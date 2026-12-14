import { AppError, ErrorCode, type ListQuery, type Meta } from "@repo/domain";

export type ListResult<T> = { data: Partial<T>[]; meta: Meta };

export function listOptions<K extends string>(
  { page = 1, limit = 20, fields, sort }: ListQuery,
  allowed: Record<K, true>,
  sortable: Partial<Record<K, true>> = allowed,
) {
  const requested = new Set(fields?.split(","));
  const select: Partial<Record<K, true>> = {};
  for (const key in allowed) {
    if (requested.has(key)) select[key] = true;
  }
  const orderBy = (sort || "-id").split(",").map((field) => {
    const descending = field.startsWith("-");
    const name = descending ? field.slice(1) : field;
    if (!Object.hasOwn(sortable, name)) {
      throw new AppError("Invalid sort field", ErrorCode.VALIDATION_ERROR);
    }
    return { [name]: descending ? ("desc" as const) : ("asc" as const) };
  });

  return {
    options: {
      skip: (page - 1) * limit,
      take: limit,
      select: Object.keys(select).length ? select : allowed,
      orderBy,
    },
    meta(total: number): Meta {
      const totalPages = Math.ceil(total / limit);
      return {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      };
    },
  };
}
