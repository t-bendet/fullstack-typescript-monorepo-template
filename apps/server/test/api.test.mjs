import assert from "node:assert/strict";
import { test } from "node:test";
import { ErrorResponseSchema } from "@repo/domain";
import { startApi } from "./server.mjs";

const base = await startApi();

async function expectError(path, status, options) {
  const res = await fetch(base + path, options);
  assert.equal(res.status, status);
  const { error } = ErrorResponseSchema.parse(await res.json());
  assert.equal(error.statusCode, status);
  assert.equal(error.stack, undefined);
  return { error, headers: res.headers };
}

test("a broken session is anonymous for status but unauthorized on protected routes", async () => {
  const headers = { cookie: "jwt=invalid" };
  const res = await fetch(base + "/auth/status", { headers });
  assert.equal(res.status, 200);
  assert.equal((await res.json()).data.isAuthenticated, false);
  const { error } = await expectError("/users/me", 401, { headers });
  assert.equal(error.code, "INVALID_TOKEN");
});

test("access checks precede input validation on protected writes", async () => {
  const { error } = await expectError("/cart/items/invalid", 401, {
    method: "PATCH",
  });
  assert.equal(error.code, "UNAUTHORIZED");
  await expectError("/categories", 401, { method: "POST" });
});

test("signup reports a mismatched password at the confirmation field", async () => {
  const { error } = await expectError("/auth/signup", 400, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test user",
      email: "user@example.com",
      password: "long-enough",
      passwordConfirm: "different",
    }),
  });
  assert.equal(error.code, "VALIDATION_ERROR");
  assert.ok(
    error.details.some(
      ({ path }) => path?.join(".") === "body.passwordConfirm",
    ),
  );
});

test("category listing rejects invalid page sizes and unsupported sort fields", async () => {
  for (const query of ["limit=0", "sort=-unknown", "sort=thumbnail"]) {
    const { error } = await expectError("/categories?" + query, 400);
    assert.equal(error.code, "VALIDATION_ERROR");
  }
});
