import {
  apiPaths,
  AuthLoginRequestSchema,
  AuthSignUpRequestSchema,
  AuthUpdatePasswordRequestSchema,
  createEmptyResponse,
  createSingleItemResponse,
  type UserDTO,
} from "@repo/domain";
import { type Request, type Response, Router } from "express";
import { loginLimiter, signupLimiter } from "../http/rate-limits.js";
import { parseRequest } from "../http/request.js";
import { asUser } from "./access.js";
import { clearSession, readToken, setSession } from "./cookies.js";
import { isAuthenticated, login, signup, updatePassword } from "./service.js";

export const authRoutes: Router = Router();

function sendSession(
  req: Request,
  res: Response,
  { token, user }: { token: string; user: UserDTO },
) {
  setSession(req, res, token);
  res.json(createSingleItemResponse(user));
}

authRoutes.post(apiPaths.signup, signupLimiter, async (req, res) => {
  const { body } = parseRequest(AuthSignUpRequestSchema, req);
  sendSession(req, res.status(201), await signup(body));
});

authRoutes.post(apiPaths.login, loginLimiter, async (req, res) => {
  const { body } = parseRequest(AuthLoginRequestSchema, req);
  sendSession(req, res, await login(body));
});

authRoutes.get(apiPaths.authStatus, async (req, res) => {
  res.json(
    createSingleItemResponse({
      isAuthenticated: await isAuthenticated(readToken(req)),
    }),
  );
});

authRoutes.post(
  apiPaths.logout,
  asUser((req, res) => {
    clearSession(req, res);
    res.json(createEmptyResponse());
  }),
);

authRoutes.patch(
  apiPaths.updatePassword,
  asUser(async (req, res, user) => {
    const { body } = parseRequest(AuthUpdatePasswordRequestSchema, req);
    sendSession(req, res, await updatePassword(user.id, body));
  }),
);
