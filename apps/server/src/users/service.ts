import { prisma } from "@repo/database";
import type {
  UserCreateInput,
  UserDTO,
  UserListQuery,
  UserUpdateInput,
} from "@repo/domain";
import { listOptions, type ListResult } from "../data/list.js";

export const publicUser = {
  id: true,
  name: true,
  email: true,
  role: true,
  emailVerified: true,
  createdAt: true,
  v: true,
} satisfies Record<keyof UserDTO, true>;

export async function listUsers(
  query: UserListQuery = {},
): Promise<ListResult<UserDTO>> {
  const { options, meta } = listOptions(query, publicUser);
  const where = { role: query.role };
  const [data, total] = await prisma.$transaction([
    prisma.user.findMany({ where, ...options }),
    prisma.user.count({ where }),
  ]);
  return { data, meta: meta(total) };
}

export function getUser(id: string): Promise<UserDTO> {
  return prisma.user.findUniqueOrThrow({ where: { id }, select: publicUser });
}

export function createUser(data: UserCreateInput): Promise<UserDTO> {
  return prisma.user.create({ data, select: publicUser });
}

export function updateUser(
  id: string,
  data: UserUpdateInput,
): Promise<UserDTO> {
  return prisma.user.update({ where: { id }, data, select: publicUser });
}

export async function deleteUser(id: string) {
  await prisma.user.delete({ where: { id } });
}
