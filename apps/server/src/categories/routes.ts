import {
  apiPaths,
  CategoryCreateRequestSchema,
  CategoryDeleteByIdRequestSchema,
  CategoryGetAllRequestSchema,
  CategoryGetByIdRequestSchema,
  CategoryUpdateByIdRequestSchema,
  createEmptyResponse,
  createListResponse,
  createSingleItemResponse,
} from "@repo/domain";
import { Router } from "express";
import { asAdmin } from "../auth/access.js";
import { parseRequest } from "../http/request.js";
import {
  createCategory,
  deleteCategory,
  getCategory,
  listCategories,
  updateCategory,
} from "./service.js";

export const categoryRoutes: Router = Router();

categoryRoutes.get(apiPaths.categories, async (req, res) => {
  const { query } = parseRequest(CategoryGetAllRequestSchema, req);
  const { data, meta } = await listCategories(query);
  res.json(createListResponse(data, meta));
});

categoryRoutes.get(apiPaths.category, async (req, res) => {
  const { params } = parseRequest(CategoryGetByIdRequestSchema, req);
  res.json(createSingleItemResponse(await getCategory(params.id)));
});

categoryRoutes.post(
  apiPaths.categories,
  asAdmin(async (req, res) => {
    const { body } = parseRequest(CategoryCreateRequestSchema, req);
    res.status(201).json(createSingleItemResponse(await createCategory(body)));
  }),
);

categoryRoutes.patch(
  apiPaths.category,
  asAdmin(async (req, res) => {
    const { body, params } = parseRequest(CategoryUpdateByIdRequestSchema, req);
    res.json(createSingleItemResponse(await updateCategory(params.id, body)));
  }),
);

categoryRoutes.delete(
  apiPaths.category,
  asAdmin(async (req, res) => {
    const { params } = parseRequest(CategoryDeleteByIdRequestSchema, req);
    await deleteCategory(params.id);
    res.json(createEmptyResponse());
  }),
);
