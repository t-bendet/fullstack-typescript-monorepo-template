import { request } from "@/lib/api-client";
import { apiPaths, CategoryGetAllResponseSchema } from "@repo/domain";
import { queryOptions } from "@tanstack/react-query";

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: ({ signal }) =>
    request(CategoryGetAllResponseSchema, { url: apiPaths.categories, signal }),
  refetchOnMount: false,
});
