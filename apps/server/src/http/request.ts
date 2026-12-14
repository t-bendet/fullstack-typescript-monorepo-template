import type { Request, RequestHandler, Response } from "express";
import type { ZodType } from "zod";
import {
  createSingleItemResponse,
  createListResponse,
  createEmptyResponse,
  type Meta,
} from "@repo/domain";

export type HttpContext = { req: Request; res: Response };
type Success = ReturnType<typeof createSingleItemResponse>;

export function routesFor<Actor>(
  authorize: (req: Request) => Actor | Promise<Actor>,
) {
  return function route<Input>(
    schema: ZodType<Input>,
    handle: (
      input: Input,
      context: HttpContext & { user: Actor },
    ) => Success | Promise<Success>,
  ): RequestHandler {
    return async (req, res) => {
      const user = await authorize(req);
      const input = schema.parse({
        params: req.params,
        query: req.query,
        body: req.body,
      });
      res.json(await handle(input, { req, res, user }));
    };
  };
}

export const publicRoute = routesFor(() => undefined);

export async function item<T>(data: T | Promise<T>) {
  return createSingleItemResponse(await data);
}

export async function page(result: Promise<{ data: unknown[]; meta: Meta }>) {
  const { data, meta } = await result;
  return createListResponse(data, meta);
}

export async function empty(operation: Promise<unknown>) {
  await operation;
  return createEmptyResponse();
}
