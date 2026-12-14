import { z } from "zod";
import { listQuery, ListResponseSchema, request } from "./common.js";
import { IdValidator } from "./shared.js";

export const NAME = ["Headphones", "Earphones", "Speakers"] as const;
const name = z.enum(NAME);
export type NAME = z.infer<typeof name>;

const categoryQuery = listQuery.extend({ name: name.optional() });
export type CategoryListQuery = z.infer<typeof categoryQuery>;
export const CategoryGetAllRequestSchema = request.extend({
  query: categoryQuery.optional(),
});

export const CategoryGetByIdRequestSchema = request.extend({
  params: z.strictObject({ id: IdValidator("Category") }),
});

const category = z.object({
  name,
  thumbnail: z.object({
    altText: z.string().min(1, "Alt text is required"),
    ariaLabel: z.string().min(1, "Aria label is required"),
    src: z.url("Src must be a valid URL"),
  }),
});

export const CategoryCreateRequestSchema = request.extend({ body: category });
export type CategoryCreateInput = z.infer<typeof category>;

export const CategoryUpdateByIdRequestSchema =
  CategoryGetByIdRequestSchema.extend({
    body: category.partial().strict(),
  });
export type CategoryUpdateInput = z.infer<
  typeof CategoryUpdateByIdRequestSchema.shape.body
>;
export const CategoryDeleteByIdRequestSchema = CategoryGetByIdRequestSchema;

export const CategoryDTOSchema = category.extend({
  id: IdValidator("Category"),
  createdAt: z.coerce.date(),
  v: z.number(),
});

export type CategoryDTO = z.infer<typeof CategoryDTOSchema>;
export const CategoryGetAllResponseSchema =
  ListResponseSchema(CategoryDTOSchema);
export type CategoryGetAllResponse = z.infer<
  typeof CategoryGetAllResponseSchema
>;
