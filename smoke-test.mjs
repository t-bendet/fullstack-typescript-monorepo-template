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

test("category navigation returns a paginated list, including on an empty database", async () => {
  const categories = await get("/categories");
  assert.equal(categories.success, true);
  assert.ok(Array.isArray(categories.data));
  assert.ok(Number.isInteger(categories.meta.total));
  assert.ok(categories.meta.total >= categories.data.length);
  for (const category of categories.data) {
    assert.ok(category.name);
    assert.ok(category.thumbnail.src);
  }
});

test("an anonymous visitor cannot access a server cart", async () => {
  const result = await get("/cart", 401);
  assert.equal(result.success, false);
  assert.equal(result.error.code, "UNAUTHORIZED");
});
