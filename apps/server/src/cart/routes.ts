import {
  AddToCartRequestSchema,
  apiPaths,
  request,
  CartItemRequestSchema,
  SyncCartRequestSchema,
  UpdateCartItemRequestSchema,
} from "@repo/domain";
import { Router } from "express";
import { asUser } from "../auth/access.js";
import { empty, item } from "../http/request.js";
import {
  addToCart,
  clearCart,
  getCart,
  removeFromCart,
  syncCart,
  updateCartItem,
} from "./service.js";

export const cartRoutes: Router = Router();

cartRoutes.get(
  apiPaths.cart,
  asUser(request, (_, { user }) => item(getCart(user.id))),
);

cartRoutes.post(
  apiPaths.cart,
  asUser(AddToCartRequestSchema, ({ body }, { user }) =>
    item(addToCart(user.id, body)),
  ),
);

cartRoutes.post(
  apiPaths.cartSync,
  asUser(SyncCartRequestSchema, ({ body }, { user }) =>
    item(syncCart(user.id, body)),
  ),
);

const itemPath = apiPaths.cartItem(":cartItemId");

cartRoutes.patch(
  itemPath,
  asUser(UpdateCartItemRequestSchema, ({ params, body }, { user }) =>
    item(updateCartItem(user.id, params.cartItemId, body.quantity)),
  ),
);

cartRoutes.delete(
  itemPath,
  asUser(CartItemRequestSchema, ({ params }, { user }) =>
    item(removeFromCart(user.id, params.cartItemId)),
  ),
);

cartRoutes.delete(
  apiPaths.cart,
  asUser(request, (_, { user }) => empty(clearCart(user.id))),
);
