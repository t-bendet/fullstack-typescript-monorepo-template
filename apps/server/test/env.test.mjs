import assert from "node:assert/strict";
import { test } from "node:test";
import { configure } from "./server.mjs";

test("malformed proxy counts fail during environment loading", async () => {
  for (const [index, hops] of [
    "",
    " ",
    "-1",
    "1.5",
    "true",
    "1e2",
    "0x10",
    "1 ",
    "9007199254740992",
  ].entries()) {
    configure({ hops });
    await assert.rejects(
      import(`../src/env.ts?case=${index}`),
      /TRUST_PROXY_HOPS/,
    );
  }
});
