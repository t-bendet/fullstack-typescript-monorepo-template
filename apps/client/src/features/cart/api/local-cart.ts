import {
  CartProductSchema,
  combineProducts,
  summarizeCart,
  type CartProduct,
  type SyncCartInput,
  type CartQuantityChange,
} from "@repo/domain";

const storageKey = "audiophile_cart";
const storedItems = CartProductSchema.array();

function readProducts(): CartProduct[] {
  try {
    const value = localStorage.getItem(storageKey);
    if (value)
      return combineProducts(storedItems.parse(JSON.parse(value)?.items));
  } catch (error) {
    if (import.meta.env?.DEV) console.warn("Cannot read saved cart", error);
  }
  return [];
}

function guestCart(products: CartProduct[]) {
  return summarizeCart(
    products.map((item) => ({ ...item, id: item.productId })),
  );
}

function save(products: CartProduct[]) {
  const cart = guestCart(products);
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch (error) {
    if (import.meta.env?.DEV) console.warn("Cannot save cart", error);
  }
  return cart;
}

export const localCart = {
  read: () => guestCart(readProducts()),
  add: (product: CartProduct) =>
    save(combineProducts([...readProducts(), product])),
  update({ id, quantity }: CartQuantityChange) {
    return save(
      readProducts().map((item) =>
        item.productId === id ? { ...item, quantity } : item,
      ),
    );
  },
  remove(id: string) {
    return save(readProducts().filter((item) => item.productId !== id));
  },
  clear: () => save([]),
  async transfer(send: (input: SyncCartInput) => Promise<unknown>) {
    const items = readProducts().map(({ productId, quantity }) => ({
      productId,
      quantity,
    }));
    if (!items.length) return;
    const sent = new Map(
      items.map(({ productId, quantity }) => [productId, quantity]),
    );
    await send({ items });
    // Another tab can still add items while the transfer is in flight.
    const remaining = readProducts().map((item) => ({
      ...item,
      quantity: item.quantity - (sent.get(item.productId) ?? 0),
    }));
    save(remaining.filter((item) => item.quantity > 0));
  },
};
