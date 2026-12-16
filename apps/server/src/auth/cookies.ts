import type { CookieOptions, Request, Response } from "express";
import { env } from "../env.js";

const cookieName = "jwt";

export function readToken(req: Request): string | null {
  const authorization = req.headers.authorization;
  if (authorization?.startsWith("Bearer ")) return authorization.slice(7);
  const cookie = req.cookies?.[cookieName];
  return typeof cookie === "string" ? cookie : null;
}

function options(req: Request): CookieOptions {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production" || req.secure,
    // In production the client can be on another site. Browsers require TLS for SameSite=None.
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
  };
}

export function setSession(req: Request, res: Response, token: string) {
  res.cookie(cookieName, token, {
    ...options(req),
    expires: new Date(Date.now() + env.JWT_COOKIE_EXPIRES_IN * 86_400_000),
  });
}

export function clearSession(req: Request, res: Response) {
  res.clearCookie(cookieName, options(req));
}
