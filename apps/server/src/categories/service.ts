import { prisma } from "@repo/database";
import type {
  CategoryCreateInput,
  CategoryDTO,
  CategoryListQuery,
  CategoryUpdateInput,
} from "@repo/domain";
import { listOptions, type ListResult } from "../data/list.js";

const sortable = {
  id: true,
  name: true,
  createdAt: true,
  v: true,
} as const;
const publicCategory = { ...sortable, thumbnail: true } satisfies Record<
  keyof CategoryDTO,
  true
>;

export async function listCategories(
  query: CategoryListQuery = {},
): Promise<ListResult<CategoryDTO>> {
  const { options, meta } = listOptions(query, publicCategory, sortable);
  const where = { name: query.name };
  const [data, total] = await prisma.$transaction([
    prisma.category.findMany({ where, ...options }),
    prisma.category.count({ where }),
  ]);
  return { data, meta: meta(total) };
}

export function getCategory(id: string): Promise<CategoryDTO> {
  return prisma.category.findUniqueOrThrow({
    where: { id },
    select: publicCategory,
  });
}

export function createCategory(
  data: CategoryCreateInput,
): Promise<CategoryDTO> {
  return prisma.category.create({ data, select: publicCategory });
}

export function updateCategory(
  id: string,
  data: CategoryUpdateInput,
): Promise<CategoryDTO> {
  return prisma.category.update({
    where: { id },
    data,
    select: publicCategory,
  });
}

export async function deleteCategory(id: string) {
  await prisma.category.delete({ where: { id } });
}
