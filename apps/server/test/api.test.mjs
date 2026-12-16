import assert from "node:assert/strict";
import { test } from "node:test";
import { ErrorResponseSchema, UserGetAllRequestSchema } from "@repo/domain";
import { listOptions } from "../src/data/list.ts";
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
  for (const [method, path] of [
    ["PATCH", "/users/invalid"],
    ["POST", "/users"],
  ]) {
    const { error } = await expectError(path, 401, { method });
    assert.equal(error.code, "UNAUTHORIZED");
  }
});

test("removed routes use the standard unknown-route response", async () => {
  for (const [path, methods] of [
    ["/cart", ["GET", "POST", "DELETE"]],
    ["/cart/sync", ["POST"]],
    ["/cart/items/invalid", ["PATCH", "DELETE"]],
    ["/categories", ["GET", "POST"]],
    ["/categories/invalid", ["GET", "PATCH", "DELETE"]],
  ]) {
    for (const method of methods) {
      const { error } = await expectError(path, 404, { method });
      assert.equal(error.code, "NOT_FOUND");
    }
  }
});

test("public signup rejects a caller-supplied administrator role", async () => {
  const { error } = await expectError("/auth/signup", 400, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Test user",
      email: "user@example.com",
      password: "long-enough",
      passwordConfirm: "long-enough",
      role: "ADMIN",
    }),
  });
  assert.equal(error.code, "VALIDATION_ERROR");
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

test("user list queries validate pagination and restrict selection and sorting to public fields", async () => {
  const { publicUser } = await import("../src/users/service.ts");
  for (const query of [{ limit: "0" }, { page: "-1" }, { limit: "2.5" }]) {
    assert.equal(
      UserGetAllRequestSchema.safeParse({ params: {}, query }).success,
      false,
    );
  }

  const { query } = UserGetAllRequestSchema.parse({
    params: {},
    query: {
      page: "2",
      limit: "3",
      role: "USER",
      fields: "name,password",
      sort: "-createdAt,name",
    },
  });
  const { options, meta } = listOptions(query, publicUser);
  assert.deepEqual(options, {
    skip: 3,
    take: 3,
    select: { name: true },
    orderBy: [{ createdAt: "desc" }, { name: "asc" }],
  });
  assert.deepEqual(meta(7), {
    page: 2,
    limit: 3,
    total: 7,
    totalPages: 3,
    hasNext: true,
    hasPrev: true,
  });
  for (const sort of [
    "-unknown",
    "password",
    "name,-passwordResetToken",
    "constructor",
  ]) {
    assert.throws(() => listOptions({ sort }, publicUser), {
      code: "VALIDATION_ERROR",
      statusCode: 400,
    });
  }
});
