import { z } from "zod";

export const IdValidator = (identifier = "Document") =>
  z
    .string({ message: `${identifier} Id is required` })
    .length(24, { message: "Invalid ID length" });

export const PasswordValidator = (identifier = "Password") =>
  z
    .string({ message: `${identifier} is required` })
    .min(8, "Password must be at least 8 characters")
    .max(20, "Password must be at most 20 characters");

export const profile = z.strictObject({
  name: z.string({ message: "User Name is required" }).min(2).max(30),
  email: z.email("Please provide a valid email!"),
});

export function passwordsMatch(input: {
  password: string;
  passwordConfirm: string;
}) {
  return input.password === input.passwordConfirm;
}

export const passwordMismatch = {
  message: "Password and PasswordConfirm must match!",
  path: ["passwordConfirm"],
};

const registrationFields = profile.extend({
  password: PasswordValidator(),
  passwordConfirm: PasswordValidator("Password confirm"),
});

export const loginInput = registrationFields.pick({
  email: true,
  password: true,
});
export const signupInput = registrationFields.refine(
  passwordsMatch,
  passwordMismatch,
);
