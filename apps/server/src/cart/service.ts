import { prisma } from "@repo/database";
import {
  type AddToCartInput,
  AppError,
  type CartDTO,
  combineProducts,
  ErrorCode,
  summarizeCart,
  type SyncCartInput,
} from "@repo/domain";

function cartFor(userId: string) {
  return { where: { userId }, create: { userId }, update: {} };
}

export async function getCart(userId: string): Promise<CartDTO> {
  const { id, items, createdAt, updatedAt } = await prisma.cart.upsert({
    ...cartFor(userId),
    include: {
      items: {
        include: {
          product: {
            select: { cartLabel: true, slug: true, price: true, images: true },
          },
        },
      },
    },
  });

  const lines = items.map(({ id, productId, product, quantity }) => ({
    id,
    productId,
    quantity,
    cartLabel: product.cartLabel,
    productSlug: product.slug,
    productPrice: product.price,
    productImage: product.images.thumbnail.src,
  }));
  return { id, userId, createdAt, updatedAt, ...summarizeCart(lines) };
}

async function mergeItems(userId: string, items: AddToCartInput[]) {
  const { id: cartId } = await prisma.cart.upsert({
    ...cartFor(userId),
    select: { id: true },
  });

  await prisma.$transaction(
    items.map(({ productId, quantity }) =>
      prisma.cartItem.upsert({
        where: { cartId_productId: { cartId, productId } },
        create: { cartId, productId, quantity },
        update: { quantity: { increment: quantity } },
      }),
    ),
  );
  return getCart(userId);
}

export async function addToCart(userId: string, item: AddToCartInput) {
  const product = await prisma.product.findUnique({
    where: { id: item.productId },
    select: { id: true },
  });
  if (!product) throw new AppError("Product not found", ErrorCode.NOT_FOUND);
  return mergeItems(userId, [{ ...item, productId: product.id }]);
}

export async function syncCart(userId: string, { items }: SyncCartInput) {
  const lines = combineProducts(items);
  if (!lines.length) return getCart(userId);

  // A guest cart can refer to products removed from the catalog since the last visit.
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((line) => line.productId) } },
    select: { id: true },
  });
  const available = new Set(products.map(({ id }) => id));
  return mergeItems(
    userId,
    lines.filter(({ productId }) => available.has(productId)),
  );
}

async function requireOwnedItem(userId: string, id: string) {
  const item = await prisma.cartItem.findUnique({
    where: { id },
    select: { cart: { select: { userId: true } } },
  });
  if (!item)
    throw new AppError("Cart item not found", ErrorCode.CART_ITEM_NOT_FOUND);
  if (item.cart.userId !== userId)
    throw new AppError("Unauthorized", ErrorCode.UNAUTHORIZED);
}

export async function updateCartItem(
  userId: string,
  id: string,
  quantity: number,
) {
  await requireOwnedItem(userId, id);
  await prisma.cartItem.update({ where: { id }, data: { quantity } });
  return getCart(userId);
}

export async function removeFromCart(userId: string, id: string) {
  await requireOwnedItem(userId, id);
  await prisma.cartItem.delete({ where: { id } });
  return getCart(userId);
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({ where: { cart: { userId } } });
}
