import { z } from "zod";
import { SingleItemResponseSchema } from "./common.js";
import {
  PasswordValidator,
  registration,
  passwordMismatch,
  passwordsMatch,
} from "./shared.js";

export const AuthSignUpRequestSchema = z.object({
  body: registration.refine(passwordsMatch, passwordMismatch),
});

export type AuthSignUpRequest = z.infer<
  typeof AuthSignUpRequestSchema.shape.body
>;

export const AuthLoginRequestSchema = z.object({
  body: registration.pick({ email: true, password: true }),
});

export type AuthLoginRequest = z.infer<
  typeof AuthLoginRequestSchema.shape.body
>;

export const AuthUpdatePasswordRequestSchema = z.object({
  body: z
    .strictObject({
      currentPassword: PasswordValidator("Current Password"),
      password: PasswordValidator("New Password"),
      passwordConfirm: PasswordValidator("New Password Confirm"),
    })
    .refine(passwordsMatch, passwordMismatch),
});

export type AuthUpdateUserPasswordRequest = z.infer<
  typeof AuthUpdatePasswordRequestSchema.shape.body
>;

export const AuthCheckStatusResponseSchema = SingleItemResponseSchema(
  z.strictObject({ isAuthenticated: z.boolean() }),
);
export type AuthCheckStatusResponse = z.infer<
  typeof AuthCheckStatusResponseSchema
>;
