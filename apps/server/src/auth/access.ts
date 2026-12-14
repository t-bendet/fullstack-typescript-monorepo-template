import { AppError, ErrorCode } from "@repo/domain";
import type { Request } from "express";
import { routesFor } from "../http/request.js";
import { readToken } from "./cookies.js";
import { authenticate } from "./service.js";

function requireUser(req: Request) {
  return authenticate(readToken(req));
}

export const asUser = routesFor(requireUser);

export const asAdmin = routesFor(async (req) => {
  const user = await requireUser(req);
  if (user.role !== "ADMIN") {
    throw new AppError(
      "You do not have permission to perform this action",
      ErrorCode.FORBIDDEN,
    );
  }
  return user;
});
