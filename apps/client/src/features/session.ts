import { request } from "@/lib/api-client";
import {
  apiPaths,
  AuthCheckStatusResponseSchema,
  UserDTOResponseSchema,
} from "@repo/domain";
import { queryOptions } from "@tanstack/react-query";

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  async queryFn({ signal }) {
    const { isAuthenticated } = await request(AuthCheckStatusResponseSchema, {
      url: apiPaths.authStatus,
      signal,
    });
    if (!isAuthenticated) return null;
    return request(UserDTOResponseSchema, { url: apiPaths.me, signal });
  },
  staleTime: Infinity,
});

export const authMutationKey = ["auth"] as const;
