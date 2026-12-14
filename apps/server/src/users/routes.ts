import {
  apiPaths,
  createEmptyResponse,
  createListResponse,
  createSingleItemResponse,
  UserCreateRequestSchema,
  UserDeleteByIdRequestSchema,
  UserDeleteMeRequestSchema,
  UserGetAllRequestSchema,
  UserGetByIdRequestSchema,
  UserGetMeRequestSchema,
  UserUpdateByIdRequestSchema,
  UserUpdateMeRequestSchema,
} from "@repo/domain";
import { Router } from "express";
import { asAdmin, asUser } from "../auth/access.js";
import { parseRequest } from "../http/request.js";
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
  asUser(async (req, res, user) => {
    parseRequest(UserGetMeRequestSchema, req);
    res.json(createSingleItemResponse(user));
  }),
);

userRoutes.patch(
  apiPaths.updateMe,
  asUser(async (req, res, user) => {
    const { body } = parseRequest(UserUpdateMeRequestSchema, req);
    res.json(createSingleItemResponse(await updateUser(user.id, body)));
  }),
);

userRoutes.delete(
  apiPaths.deleteMe,
  asUser(async (req, res, user) => {
    parseRequest(UserDeleteMeRequestSchema, req);
    await updateUser(user.id, { active: false });
    res.json(createEmptyResponse());
  }),
);

userRoutes.get(
  apiPaths.users,
  asAdmin(async (req, res) => {
    const { query } = parseRequest(UserGetAllRequestSchema, req);
    const { data, meta } = await listUsers(query);
    res.json(createListResponse(data, meta));
  }),
);

userRoutes.post(
  apiPaths.users,
  asAdmin(async (req, res) => {
    const { body } = parseRequest(UserCreateRequestSchema, req);
    res.status(201).json(createSingleItemResponse(await createUser(body)));
  }),
);

userRoutes.get(
  apiPaths.user,
  asAdmin(async (req, res) => {
    const { params } = parseRequest(UserGetByIdRequestSchema, req);
    res.json(createSingleItemResponse(await getUser(params.id)));
  }),
);

userRoutes.patch(
  apiPaths.user,
  asAdmin(async (req, res) => {
    const { params, body } = parseRequest(UserUpdateByIdRequestSchema, req);
    res.json(createSingleItemResponse(await updateUser(params.id, body)));
  }),
);

userRoutes.delete(
  apiPaths.user,
  asAdmin(async (req, res) => {
    const { params } = parseRequest(UserDeleteByIdRequestSchema, req);
    await deleteUser(params.id);
    res.json(createEmptyResponse());
  }),
);
