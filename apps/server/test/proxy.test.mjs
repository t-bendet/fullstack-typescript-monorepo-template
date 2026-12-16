import { test } from "node:test";
import { checkSession, startProbe } from "./session-probe.mjs";

test("one trusted TLS proxy supplies the client address and protocol", async () => {
  const { base } = await startProbe({ hops: "1" });
  await checkSession(
    base,
    {
      "X-Forwarded-For": "192.0.2.8, 192.0.2.7",
      "X-Forwarded-Proto": "https",
    },
    { ip: "192.0.2.7", secure: true },
  );
});
