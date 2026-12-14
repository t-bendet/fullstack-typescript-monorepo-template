import {
  apiPaths,
  request,
  UserCreateRequestSchema,
  UserGetAllRequestSchema,
  UserByIdRequestSchema,
  UserUpdateByIdRequestSchema,
  UserUpdateMeRequestSchema,
} from "@repo/domain";
import { Router } from "express";
import { asAdmin, asUser } from "../auth/access.js";
import { empty, item, page } from "../http/request.js";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "./service.js";

export const userRoutes: Router = Router();

userRoutes.get(
  apiPaths.me,
  asUser(request, (_, { user }) => item(user)),
);

userRoutes.patch(
  apiPaths.updateMe,
  asUser(UserUpdateMeRequestSchema, ({ body }, { user }) =>
    item(updateUser(user.id, body)),
  ),
);

userRoutes.delete(
  apiPaths.deleteMe,
  asUser(request, (_, { user }) =>
    empty(updateUser(user.id, { active: false })),
  ),
);

userRoutes.get(
  apiPaths.users,
  asAdmin(UserGetAllRequestSchema, ({ query }) => page(listUsers(query))),
);

userRoutes.post(
  apiPaths.users,
  asAdmin(UserCreateRequestSchema, ({ body }, { res }) => {
    res.status(201);
    return item(createUser(body));
  }),
);

userRoutes.get(
  apiPaths.user,
  asAdmin(UserByIdRequestSchema, ({ params }) => item(getUser(params.id))),
);

userRoutes.patch(
  apiPaths.user,
  asAdmin(UserUpdateByIdRequestSchema, ({ params, body }) =>
    item(updateUser(params.id, body)),
  ),
);

userRoutes.delete(
  apiPaths.user,
  asAdmin(UserByIdRequestSchema, ({ params }) => empty(deleteUser(params.id))),
);
