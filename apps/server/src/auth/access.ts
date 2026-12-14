import { AppError, ErrorCode, type UserDTO } from "@repo/domain";
import type { Request, RequestHandler, Response } from "express";
import { readToken } from "./cookies.js";
import { authenticate } from "./service.js";

type Handler = (
  req: Request,
  res: Response,
  user: UserDTO,
) => Promise<void> | void;

export function asUser(handler: Handler): RequestHandler {
  return async (req, res) => {
    const user = await authenticate(readToken(req));
    return handler(req, res, user);
  };
}

export function asAdmin(handler: Handler): RequestHandler {
  return asUser((req, res, user) => {
    if (user.role !== "ADMIN") {
      throw new AppError(
        "You do not have permission to perform this action",
        ErrorCode.FORBIDDEN,
      );
    }
    return handler(req, res, user);
  });
}
