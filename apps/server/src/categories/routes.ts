import {
  apiPaths,
  CategoryCreateRequestSchema,
  CategoryGetAllRequestSchema,
  CategoryByIdRequestSchema,
  CategoryUpdateByIdRequestSchema,
} from "@repo/domain";
import { Router } from "express";
import { asAdmin } from "../auth/access.js";
import { empty, item, page, publicRoute } from "../http/request.js";
import {
  createCategory,
  deleteCategory,
  getCategory,
  listCategories,
  updateCategory,
} from "./service.js";

export const categoryRoutes: Router = Router();

categoryRoutes.get(
  apiPaths.categories,
  publicRoute(CategoryGetAllRequestSchema, ({ query }) =>
    page(listCategories(query)),
  ),
);

categoryRoutes.get(
  apiPaths.category,
  publicRoute(CategoryByIdRequestSchema, ({ params }) =>
    item(getCategory(params.id)),
  ),
);

categoryRoutes.post(
  apiPaths.categories,
  asAdmin(CategoryCreateRequestSchema, ({ body }, { res }) => {
    res.status(201);
    return item(createCategory(body));
  }),
);

categoryRoutes.patch(
  apiPaths.category,
  asAdmin(CategoryUpdateByIdRequestSchema, ({ params, body }) =>
    item(updateCategory(params.id, body)),
  ),
);

categoryRoutes.delete(
  apiPaths.category,
  asAdmin(CategoryByIdRequestSchema, ({ params }) =>
    empty(deleteCategory(params.id)),
  ),
);
