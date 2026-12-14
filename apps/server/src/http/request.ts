import type { Request } from "express";
import type { ZodType } from "zod";

export function parseRequest<T>(schema: ZodType<T>, req: Request): T {
  return schema.parse({ params: req.params, query: req.query, body: req.body });
}
