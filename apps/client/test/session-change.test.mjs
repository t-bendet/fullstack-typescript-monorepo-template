import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCancelledError,
  MutationObserver,
  QueryClient,
} from "@tanstack/react-query";
import {
  privateQueryKey,
  sessionChangeOptions,
  sessionKey,
} from "../src/features/session-change.ts";

const alice = { id: "alice" };
const bob = { id: "bob" };
const privateKey = [...privateQueryKey, "preferences", alice.id];
const publicKey = ["public"];

function change(client, action) {
  return new MutationObserver(
    client,
    sessionChangeOptions(client, action),
  ).mutate();
}

test("session changes run in order and preserve public queries across accounts and logout", async () => {
  const client = new QueryClient();
  client.setQueryData(sessionKey, alice);
  client.setQueryData(privateKey, "Alice's preferences");
  client.setQueryData(publicKey, "shared");
  const pending = Promise.withResolvers();
  const first = change(client, () => pending.promise);
  const second = change(client, async () => {
    assert.deepEqual(client.getQueryData(sessionKey), bob);
    assert.equal(client.getQueryState(privateKey), undefined);
    client.setQueryData([...privateQueryKey, "profile", bob.id], bob);
    return null;
  });
  pending.resolve(bob);
  await Promise.all([first, second]);
  assert.equal(client.getQueryData(sessionKey), null);
  assert.deepEqual(client.getQueriesData({ queryKey: privateQueryKey }), []);
  assert.equal(client.getQueryData(publicKey), "shared");
});

test("a rejected change leaves the current session and private cache intact", async () => {
  const client = new QueryClient();
  client.setQueryData(sessionKey, alice);
  client.setQueryData(privateKey, "saved");
  await assert.rejects(
    change(client, async () => {
      throw new Error("Sign-in failed");
    }),
    /Sign-in failed/,
  );
  assert.deepEqual(client.getQueryData(sessionKey), alice);
  assert.equal(client.getQueryData(privateKey), "saved");
  await change(client, async () => bob);
  assert.deepEqual(client.getQueryData(sessionKey), bob);
  assert.equal(client.getQueryState(privateKey), undefined);
});

test("late session and private responses cannot overwrite a fresh sign-in by the same user", async () => {
  const client = new QueryClient();
  client.setQueryData(sessionKey, alice);
  const pending = Promise.withResolvers();
  const signals = [];
  const read = (queryKey) =>
    client.fetchQuery({
      queryKey,
      queryFn: ({ signal }) => {
        signals.push(signal);
        return pending.promise;
      },
    });
  // Cancellation reverts a refetch to cached data and rejects a first fetch.
  const sessionRead = read(sessionKey);
  const privateRead = assert.rejects(read(privateKey), isCancelledError);
  await change(client, async () => null);
  assert.equal(signals.length, 2);
  assert.ok(signals.every((signal) => signal.aborted));
  assert.equal(client.getQueryState(privateKey), undefined);
  await change(client, async () => alice);
  client.setQueryData(privateKey, "fresh");
  pending.resolve("stale");
  await privateRead;
  assert.deepEqual(await sessionRead, alice);
  assert.deepEqual(client.getQueryData(sessionKey), alice);
  assert.equal(client.getQueryData(privateKey), "fresh");
});
