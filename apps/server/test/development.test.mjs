import { test } from "node:test";
import { checkSession, startProbe } from "./session-probe.mjs";

test("local HTTP supports setting and clearing development cookies", async () => {
  const { base } = await startProbe({ mode: "development", hops: "0" });
  await checkSession(
    base,
    { origin: "http://localhost:5173" },
    { ip: "127.0.0.1", secure: false },
    false,
  );
});
