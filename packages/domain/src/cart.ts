import { z } from "zod";
import { request, SingleItemResponseSchema } from "./common.js";
import { IdValidator } from "./shared.js";

const quantity = z.number().int().positive();
const syncItem = z.strictObject({ productId: IdValidator(), quantity });

export const CartProductSchema = z.object({
  ...syncItem.shape,
  cartLabel: z.string(),
  productSlug: z.string(),
  productPrice: z.number().int().positive(),
  productImage: z.url(),
});
export type CartProduct = z.infer<typeof CartProductSchema>;

export const CartItemDTOSchema = CartProductSchema.extend({
  id: IdValidator(),
  subtotal: z.number().int().nonnegative(),
});

export type CartItemDTO = z.infer<typeof CartItemDTOSchema>;

export const CartDTOSchema = z.object({
  id: IdValidator(),
  userId: IdValidator(),
  items: z.array(CartItemDTOSchema),
  itemCount: z.number().int().nonnegative(),
  subtotal: z.number().int().nonnegative(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
});

export type CartDTO = z.infer<typeof CartDTOSchema>;

export function combineProducts<T extends z.infer<typeof syncItem>>(
  lines: readonly T[],
) {
  const byProduct = new Map<string, T>();
  for (const line of lines) {
    const productId = line.productId.toLowerCase();
    const existing = byProduct.get(productId);
    if (existing) existing.quantity += line.quantity;
    else byProduct.set(productId, { ...line, productId });
  }
  return [...byProduct.values()];
}

export function summarizeCart(lines: readonly Omit<CartItemDTO, "subtotal">[]) {
  const items = lines.map((line) => ({
    ...line,
    subtotal: line.productPrice * line.quantity,
  }));
  return {
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + item.subtotal, 0),
  };
}

export const AddToCartInputSchema = syncItem.extend({
  quantity: quantity.default(1),
});
export type AddToCartInput = z.infer<typeof AddToCartInputSchema>;
export const SyncCartInputSchema = z.strictObject({ items: z.array(syncItem) });
export type SyncCartInput = z.infer<typeof SyncCartInputSchema>;
export const UpdateCartItemInputSchema = syncItem.pick({ quantity: true });
export type CartQuantityChange = Pick<CartItemDTO, "id" | "quantity">;
export type CartSummary = ReturnType<typeof summarizeCart>;

export const AddToCartRequestSchema = request.extend({
  body: AddToCartInputSchema,
});
export const SyncCartRequestSchema = request.extend({
  body: SyncCartInputSchema,
});
export const CartItemRequestSchema = request.extend({
  params: z.object({ cartItemId: IdValidator() }),
});
export const UpdateCartItemRequestSchema = CartItemRequestSchema.extend({
  body: UpdateCartItemInputSchema,
});

export const CartResponseSchema = SingleItemResponseSchema(CartDTOSchema);
export type CartResponse = z.infer<typeof CartResponseSchema>;
