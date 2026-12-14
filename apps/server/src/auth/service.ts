import { prisma, type Prisma } from "@repo/database";
import {
  AppError,
  type AuthLoginRequest,
  type AuthSignUpRequest,
  type AuthUpdateUserPasswordRequest,
  ErrorCode,
  type UserDTO,
} from "@repo/domain";
import jwt from "jsonwebtoken";
import { env } from "../env.js";
import { createUser, publicUser } from "../users/service.js";

function session(user: UserDTO) {
  const token = jwt.sign({ id: user.id }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
  return { user, token };
}

async function verifyPassword(
  where: Prisma.UserWhereUniqueInput,
  candidate: string,
  message: string,
): Promise<UserDTO> {
  const account = await prisma.user.findUnique({
    where,
    select: { ...publicUser, password: true },
  });
  if (account) {
    const { password, ...user } = account;
    if (await prisma.user.validatePassword(candidate, password)) return user;
  }
  throw new AppError(message, ErrorCode.INVALID_CREDENTIALS);
}

export async function signup(data: AuthSignUpRequest) {
  return session(await createUser(data));
}

export async function login({ email, password }: AuthLoginRequest) {
  return session(
    await verifyPassword({ email }, password, "Incorrect email or password"),
  );
}

export async function updatePassword(
  id: string,
  { currentPassword, password, passwordConfirm }: AuthUpdateUserPasswordRequest,
) {
  await verifyPassword(
    { id },
    currentPassword,
    "Your current password is wrong.",
  );
  const user = await prisma.user.update({
    where: { id },
    data: { password, passwordConfirm },
    select: publicUser,
  });
  return session(user);
}

function verifyToken(token: string) {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof payload !== "string" &&
      typeof payload.id === "string" &&
      typeof payload.iat === "number"
    ) {
      return { id: payload.id, issuedAt: payload.iat };
    }
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw new AppError(
        "Your token has expired! Please log in again.",
        ErrorCode.TOKEN_EXPIRED,
      );
    }
    if (!(error instanceof jwt.JsonWebTokenError)) throw error;
  }
  throw new AppError(
    "Invalid token. Please log in again!",
    ErrorCode.INVALID_TOKEN,
  );
}

export async function authenticate(token: string | null): Promise<UserDTO> {
  if (!token) {
    throw new AppError(
      "You are not logged in! Please log in to gain access",
      ErrorCode.UNAUTHORIZED,
    );
  }
  const { id, issuedAt } = verifyToken(token);
  const account = await prisma.user.findUnique({
    where: { id },
    select: { ...publicUser, passwordChangedAt: true },
  });
  if (!account) {
    throw new AppError(
      "The user belonging to this token no longer exists",
      ErrorCode.UNAUTHORIZED,
    );
  }
  const { passwordChangedAt, ...user } = account;
  // JWT issue times have second precision, including tokens issued by the password change itself.
  if (
    passwordChangedAt &&
    issuedAt < Math.floor(passwordChangedAt.getTime() / 1000)
  ) {
    throw new AppError(
      "User recently changed password! Please log in again",
      ErrorCode.UNAUTHORIZED,
    );
  }
  return user;
}

export async function isAuthenticated(token: string | null) {
  try {
    await authenticate(token);
    return true;
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 401) return false;
    throw error;
  }
}
