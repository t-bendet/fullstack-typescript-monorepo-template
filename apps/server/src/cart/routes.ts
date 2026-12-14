import {
  AddToCartRequestSchema,
  apiPaths,
  ClearCartRequestSchema,
  createEmptyResponse,
  createSingleItemResponse,
  GetCartRequestSchema,
  RemoveFromCartRequestSchema,
  SyncCartRequestSchema,
  UpdateCartItemRequestSchema,
} from "@repo/domain";
import { Router } from "express";
import { asUser } from "../auth/access.js";
import { parseRequest } from "../http/request.js";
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
  asUser(async (req, res, user) => {
    parseRequest(GetCartRequestSchema, req);
    res.json(createSingleItemResponse(await getCart(user.id)));
  }),
);

cartRoutes.post(
  apiPaths.cart,
  asUser(async (req, res, user) => {
    const { body } = parseRequest(AddToCartRequestSchema, req);
    res.json(createSingleItemResponse(await addToCart(user.id, body)));
  }),
);

cartRoutes.post(
  apiPaths.cartSync,
  asUser(async (req, res, user) => {
    const { body } = parseRequest(SyncCartRequestSchema, req);
    res.json(createSingleItemResponse(await syncCart(user.id, body)));
  }),
);

const itemPath = apiPaths.cartItem(":cartItemId");

cartRoutes.patch(
  itemPath,
  asUser(async (req, res, user) => {
    const { params, body } = parseRequest(UpdateCartItemRequestSchema, req);
    res.json(
      createSingleItemResponse(
        await updateCartItem(user.id, params.cartItemId, body.quantity),
      ),
    );
  }),
);

cartRoutes.delete(
  itemPath,
  asUser(async (req, res, user) => {
    const { params } = parseRequest(RemoveFromCartRequestSchema, req);
    res.json(
      createSingleItemResponse(
        await removeFromCart(user.id, params.cartItemId),
      ),
    );
  }),
);

cartRoutes.delete(
  apiPaths.cart,
  asUser(async (req, res, user) => {
    parseRequest(ClearCartRequestSchema, req);
    await clearCart(user.id);
    res.json(createEmptyResponse());
  }),
);
