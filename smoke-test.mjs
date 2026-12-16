#!/usr/bin/env node
import assert from "node:assert/strict";
import { test } from "node:test";

const base = process.env.SMOKE_API_URL ?? "http://localhost:8000/api/v1";

async function get(path, status = 200) {
  const url = base.replace(/\/$/, "") + path;
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  assert.equal(
    response.status,
    status,
    `GET ${url} returned ${response.status}`,
  );
  return response.json();
}

test("the health endpoint reports a running server", async () => {
  const health = await get("/health");
  assert.equal(health.status, "ok");
  assert.ok(Number.isFinite(health.uptime));
});

test("public session status recognizes an anonymous visitor", async () => {
  const status = await get("/auth/status");
  assert.equal(status.success, true);
  assert.equal(status.data.isAuthenticated, false);
});

test("an anonymous visitor cannot read the current user", async () => {
  const result = await get("/users/me", 401);
  assert.equal(result.success, false);
  assert.equal(result.error.code, "UNAUTHORIZED");
});

test("unknown endpoints return the standard not-found error", async () => {
  for (const path of ["/unknown", "/unknown/nested"]) {
    const result = await get(path, 404);
    assert.equal(result.success, false);
    assert.equal(result.error.code, "NOT_FOUND");
  }
});
