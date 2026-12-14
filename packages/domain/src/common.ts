import { z } from "zod";
import { ErrorObjectSchema, type ErrorObject } from "./app-error.js";

const MetaSchema = z.object({
  page: z.number().int().nonnegative(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
  hasNext: z.boolean(),
  hasPrev: z.boolean(),
});

export type Meta = z.infer<typeof MetaSchema>;

const success = z.object({
  success: z.literal(true),
  timestamp: z.iso.datetime(),
});

export const SingleItemResponseSchema = <T extends z.ZodType>(data: T) =>
  success.extend({ data });

export const ListResponseSchema = <T extends z.ZodType>(item: T) =>
  success.extend({ data: z.array(item), meta: MetaSchema });

export const EmptyResponseSchema = SingleItemResponseSchema(z.null());
export type EmptyResponse = z.infer<typeof EmptyResponseSchema>;

export const ErrorResponseSchema = z.object({
  success: z.literal(false),
  timestamp: z.iso.datetime(),
  data: z.null(),
  error: ErrorObjectSchema,
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

export function createSingleItemResponse<T>(data: T) {
  return { success: true as const, timestamp: new Date().toISOString(), data };
}

export function createListResponse<T>(data: T[], meta: Meta) {
  return { ...createSingleItemResponse(data), meta };
}

export function createEmptyResponse(): EmptyResponse {
  return createSingleItemResponse(null);
}

export function createErrorResponse(error: ErrorObject): ErrorResponse {
  return {
    success: false,
    timestamp: new Date().toISOString(),
    data: null,
    error,
  };
}

export const request = z.object({
  params: z.strictObject({}),
  body: z.undefined(),
  query: z.object({}),
});

export const listQuery = z.object({
  sort: z.string().optional(),
  fields: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

export type ListQuery = z.infer<typeof listQuery>;
