import { z } from "zod";
import { SingleItemResponseSchema } from "./common.js";
import {
  PasswordValidator,
  loginInput,
  signupInput,
  passwordMismatch,
  passwordsMatch,
} from "./shared.js";

export { loginInput, signupInput };

export type AuthSignUpRequest = z.infer<typeof signupInput>;
export const AuthSignUpRequestSchema = z.object({ body: signupInput });

export type AuthLoginRequest = z.infer<typeof loginInput>;
export const AuthLoginRequestSchema = z.object({ body: loginInput });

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
