import {
  apiPaths,
  AppError,
  AuthLoginRequestSchema,
  AuthSignUpRequestSchema,
  AuthUpdatePasswordRequestSchema,
  createEmptyResponse,
  createSingleItemResponse,
  ErrorCode,
  type UserDTO,
} from "@repo/domain";
import { type ErrorRequestHandler, Router } from "express";
import { z } from "zod";
import { loginLimiter, signupLimiter } from "../http/rate-limits.js";
import { publicRoute, type HttpContext } from "../http/request.js";
import { asUser } from "./access.js";
import { clearSession, readToken, setSession } from "./cookies.js";
import { isAuthenticated, login, signup, updatePassword } from "./service.js";

export const authRoutes: Router = Router();

function sessionResponse(
  { req, res }: HttpContext,
  { token, user }: { token: string; user: UserDTO },
) {
  setSession(req, res, token);
  return createSingleItemResponse(user);
}

authRoutes.post(
  apiPaths.signup,
  signupLimiter,
  publicRoute(AuthSignUpRequestSchema, async ({ body }, context) => {
    context.res.status(201);
    return sessionResponse(context, await signup(body));
  }),
);

authRoutes.post(
  apiPaths.login,
  loginLimiter,
  publicRoute(AuthLoginRequestSchema, async ({ body }, context) =>
    sessionResponse(context, await login(body)),
  ),
);

authRoutes.get(apiPaths.authStatus, async (req, res) => {
  res.json(
    createSingleItemResponse({
      isAuthenticated: await isAuthenticated(readToken(req)),
    }),
  );
});

authRoutes.post(
  apiPaths.logout,
  asUser(z.object({}), (_, { req, res }) => {
    clearSession(req, res);
    return createEmptyResponse();
  }),
);

authRoutes.patch(
  apiPaths.updatePassword,
  asUser(AuthUpdatePasswordRequestSchema, async ({ body }, context) =>
    sessionResponse(context, await updatePassword(context.user.id, body)),
  ),
);

const clearInvalidCredentials: ErrorRequestHandler = (
  error,
  req,
  res,
  next,
) => {
  if (
    !res.headersSent &&
    error instanceof AppError &&
    error.code === ErrorCode.INVALID_CREDENTIALS
  ) {
    clearSession(req, res);
  }
  next(error);
};
authRoutes.use(clearInvalidCredentials);
