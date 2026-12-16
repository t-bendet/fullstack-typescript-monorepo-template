import assert from "node:assert/strict";
import { test } from "node:test";
import { ErrorResponseSchema } from "@repo/domain";
import { checkSession, startProbe } from "./session-probe.mjs";

const { base, writes } = await startProbe();

test("direct requests ignore spoofed proxy headers and use secure production cookies", async () => {
  await checkSession(
    base,
    {
      "X-Forwarded-For": "192.0.2.7",
      "X-Forwarded-Proto": "https",
    },
    { ip: "127.0.0.1", secure: false },
  );
});

test("origin checks prevent cookie writes even for simple form posts", async () => {
  const before = writes();
  for (const origin of [
    "https://untrusted.example",
    "null",
    "https://client.example",
  ]) {
    for (const body of [new URLSearchParams({ value: "1" }), "{}"]) {
      const res = await fetch(base + "/probe", {
        method: "POST",
        headers: {
          origin,
          cookie: "jwt=session",
          ...(typeof body === "string" && {
            "content-type": "application/json",
          }),
        },
        body,
      });
      if (origin === "https://client.example") {
        assert.equal(res.status, 200);
        assert.equal(res.headers.get("access-control-allow-origin"), origin);
        assert.equal(
          res.headers.get("access-control-allow-credentials"),
          "true",
        );
      } else {
        assert.equal(res.status, 403);
        assert.equal(res.headers.get("set-cookie"), null);
        assert.equal(writes(), before);
      }
    }
  }
  assert.equal(writes(), before + 2);
});

test("changing forwarded IPs cannot bypass login throttling", async () => {
  for (let i = 1; i <= 11; i++) {
    const res = await fetch(base + "/auth/login", {
      method: "POST",
      headers: { "X-Forwarded-For": `192.0.2.${i}` },
    });
    const status = i <= 10 ? 400 : 429;
    assert.equal(res.status, status);
    const { error } = ErrorResponseSchema.parse(await res.json());
    assert.equal(error.statusCode, status);
    assert.equal(error.stack, undefined);
    if (status === 429) {
      assert.equal(error.code, "TOO_MANY_REQUESTS");
      assert.ok(error.message.trim());
      const retryAfter = Number(res.headers.get("retry-after"));
      assert.ok(
        Number.isInteger(retryAfter) && retryAfter > 0 && retryAfter <= 900,
      );
    }
  }
});
