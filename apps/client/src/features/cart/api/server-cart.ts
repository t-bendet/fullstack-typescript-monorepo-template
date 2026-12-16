import { request } from "@/lib/api-client";
import {
  apiPaths,
  type AddToCartInput,
  type CartQuantityChange,
  CartResponseSchema,
  EmptyResponseSchema,
  summarizeCart,
} from "@repo/domain";

export const serverCart = {
  read: (signal: AbortSignal) =>
    request(CartResponseSchema, { url: apiPaths.cart, signal }),
  add: ({ productId, quantity }: AddToCartInput) =>
    request(CartResponseSchema, {
      method: "post",
      url: apiPaths.cart,
      data: { productId, quantity },
    }),
  update: ({ id, quantity }: CartQuantityChange) =>
    request(CartResponseSchema, {
      method: "patch",
      url: apiPaths.cartItem(id),
      data: { quantity },
    }),
  remove: (id: string) =>
    request(CartResponseSchema, {
      method: "delete",
      url: apiPaths.cartItem(id),
    }),
  async clear() {
    await request(EmptyResponseSchema, {
      method: "delete",
      url: apiPaths.cart,
    });
    return summarizeCart([]);
  },
};
