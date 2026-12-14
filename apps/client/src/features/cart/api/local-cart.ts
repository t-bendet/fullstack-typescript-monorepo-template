import {
  CartItemDTOSchema,
  summarizeCart,
  type CartItemDTO,
  type SyncCartInput,
  type CartQuantityChange,
} from "@repo/domain";

const storageKey = "audiophile_cart";
const storedItems = CartItemDTOSchema.omit({
  id: true,
  subtotal: true,
}).array();

export type NewItem = Omit<CartItemDTO, "id" | "subtotal">;

function read() {
  try {
    const value = localStorage.getItem(storageKey);
    if (value) {
      const items = storedItems.parse(JSON.parse(value)?.items);
      return summarizeCart(
        items.map((item) => ({ ...item, id: item.productId })),
      );
    }
  } catch (error) {
    if (import.meta.env?.DEV) console.warn("Cannot read saved cart", error);
  }
  return summarizeCart([]);
}

function save(items: Omit<CartItemDTO, "subtotal">[]) {
  const cart = summarizeCart(items);
  try {
    localStorage.setItem(storageKey, JSON.stringify(cart));
  } catch (error) {
    if (import.meta.env?.DEV) console.warn("Cannot save cart", error);
  }
  return cart;
}

export const localCart = {
  read,
  add(input: NewItem) {
    const { items } = read();
    const existing = items.find((item) => item.productId === input.productId);
    if (existing) {
      existing.quantity += input.quantity;
      return save(items);
    }
    return save([...items, { ...input, id: input.productId }]);
  },
  update({ id, quantity }: CartQuantityChange) {
    return save(
      read().items.map((item) =>
        item.id === id ? { ...item, quantity } : item,
      ),
    );
  },
  remove(id: string) {
    return save(read().items.filter((item) => item.id !== id));
  },
  clear: () => save([]),
  async transfer(send: (input: SyncCartInput) => Promise<unknown>) {
    const { items } = read();
    if (!items.length) return;
    await send({
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    });
    // Another tab can still add items while the transfer is in flight.
    const sent = new Map(
      items.map(({ productId, quantity }) => [productId, quantity]),
    );
    const remaining = read().items.map((item) => ({
      ...item,
      quantity: item.quantity - (sent.get(item.productId) ?? 0),
    }));
    save(remaining.filter((item) => item.quantity > 0));
  },
};
