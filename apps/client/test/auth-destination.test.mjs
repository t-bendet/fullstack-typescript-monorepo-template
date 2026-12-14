import assert from "node:assert/strict";
import { test } from "node:test";
import { authReturnPath } from "../src/config/paths.ts";

test("authentication returns to a local page or defaults to home", () => {
  const destination = "/checkout?step=review#cart";
  assert.equal(
    authReturnPath(new URLSearchParams({ redirectTo: destination })),
    destination,
  );
  assert.equal(authReturnPath(new URLSearchParams()), "/");
  for (const unsafe of [
    "",
    "https://example.com",
    "//example.com",
    "/\\example.com",
    "/\t/example.com",
  ]) {
    assert.equal(
      authReturnPath(new URLSearchParams({ redirectTo: unsafe })),
      "/",
    );
  }
});
