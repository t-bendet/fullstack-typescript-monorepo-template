import { z } from "zod";
import { listQuery, request, SingleItemResponseSchema } from "./common.js";
import { IdValidator, signupInput, profile } from "./shared.js";

export const ROLE = ["ADMIN", "USER"] as const;
const role = z.enum(ROLE);
export type ROLE = z.infer<typeof role>;

const adminFields = {
  role: role.optional(),
  active: z.boolean().optional(),
  emailVerified: z.boolean().optional(),
};

export const UserUpdateMeRequestSchema = request.extend({
  body: profile.partial(),
});

const userQuery = listQuery.extend({ role: role.optional() });
export type UserListQuery = z.infer<typeof userQuery>;
export const UserGetAllRequestSchema = request.extend({
  query: userQuery.optional(),
});

export const UserCreateRequestSchema = request.extend({
  body: signupInput.safeExtend(adminFields),
});
export type UserCreateInput = z.infer<
  typeof UserCreateRequestSchema.shape.body
>;

export const UserByIdRequestSchema = request.extend({
  params: z.strictObject({ id: IdValidator("User") }),
});

const userUpdate = profile.extend(adminFields).partial();
export type UserUpdateInput = z.infer<typeof userUpdate>;
export const UserUpdateByIdRequestSchema = UserByIdRequestSchema.extend({
  body: userUpdate.required({ name: true }),
});

export const UserDTOSchema = profile.extend({
  id: IdValidator("User"),
  role,
  emailVerified: z.boolean(),
  createdAt: z.coerce.date(),
  v: z.number(),
});

export type UserDTO = z.infer<typeof UserDTOSchema>;
export const UserDTOResponseSchema = SingleItemResponseSchema(UserDTOSchema);
export type UserDTOResponse = z.infer<typeof UserDTOResponseSchema>;
