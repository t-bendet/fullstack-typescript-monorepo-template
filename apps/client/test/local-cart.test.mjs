import assert from "node:assert/strict";
import { test, beforeEach } from "node:test";
import { localCart } from "../src/features/cart/api/local-cart.ts";

const item = {
  productId: "a".repeat(24),
  productSlug: "headphones",
  cartLabel: "Headphones",
  productPrice: 75,
  productImage: "https://example.com/headphones.jpg",
  quantity: 2,
};

beforeEach(() => {
  const storage = new Map();
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
});

test("guest cart reads existing items, recomputes totals and keeps an item's identity after removal", () => {
  globalThis.localStorage.setItem(
    "audiophile_cart",
    JSON.stringify({
      items: [{ ...item, subtotal: 1 }],
      itemCount: 1,
      subtotal: 1,
    }),
  );
  assert.equal(localCart.read().subtotal, 150);
  localCart.add(item);
  localCart.add({ ...item, productId: "b".repeat(24), quantity: 1 });
  const { items, itemCount, subtotal } = localCart.read();
  assert.equal(items.length, 2);
  assert.equal(itemCount, 5);
  assert.equal(subtotal, 375);
  localCart.remove(items[0].id);
  localCart.update({ id: items[1].id, quantity: 3 });
  assert.equal(localCart.read().subtotal, 225);
  localCart.clear();
  assert.equal(localCart.read().itemCount, 0);
});

test("a failed merge can be retried and a successful merge clears the transferred cart", async () => {
  localCart.add(item);
  await assert.rejects(
    localCart.transfer(async () => {
      throw new Error("Offline");
    }),
    /Offline/,
  );
  assert.equal(localCart.read().itemCount, 2);
  let sent;
  await localCart.transfer(async (input) => {
    sent = input;
  });
  assert.deepEqual(sent, {
    items: [{ productId: item.productId, quantity: 2 }],
  });
  assert.equal(localCart.read().itemCount, 0);
});

test("corrupt or unavailable browser storage does not break the navigation cart", () => {
  globalThis.localStorage.setItem("audiophile_cart", "invalid JSON");
  assert.equal(localCart.read().itemCount, 0);
  globalThis.localStorage.setItem(
    "audiophile_cart",
    JSON.stringify({ items: [null] }),
  );
  assert.equal(localCart.read().itemCount, 0);
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    get() {
      throw new Error("Storage denied");
    },
  });
  assert.equal(localCart.read().itemCount, 0);
});

test("a transfer preserves new items and quantities added while the request is pending", async () => {
  localCart.add(item);
  const pending = Promise.withResolvers();
  const transfer = localCart.transfer(() => pending.promise);
  localCart.add({ ...item, quantity: 1 });
  localCart.add({ ...item, productId: "b".repeat(24) });
  pending.resolve();
  await transfer;
  const { items } = localCart.read();
  assert.deepEqual(
    items.map(({ productId, quantity }) => [productId, quantity]),
    [
      [item.productId, 1],
      ["b".repeat(24), 2],
    ],
  );
});
