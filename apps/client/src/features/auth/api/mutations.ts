import { switchCartOwner } from "@/features/cart/api/cart-session";
import { request } from "@/lib/api-client";
import {
  apiPaths,
  type AuthLoginRequest,
  type AuthSignUpRequest,
  EmptyResponseSchema,
  type UserDTO,
  UserDTOResponseSchema,
} from "@repo/domain";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authMutationKey, sessionQuery } from "./session";

function useSessionChange<T>(
  mutationFn: (input: T) => Promise<UserDTO | null>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authMutationKey,
    mutationFn,
    async onSuccess(user) {
      await switchCartOwner(client, user?.id ?? null);
      client.setQueryData(sessionQuery.queryKey, user);
    },
  });
}

export const useLogin = () =>
  useSessionChange((data: AuthLoginRequest) =>
    request(UserDTOResponseSchema, {
      method: "post",
      url: apiPaths.login,
      data,
    }),
  );

export const useSignup = () =>
  useSessionChange((data: AuthSignUpRequest) =>
    request(UserDTOResponseSchema, {
      method: "post",
      url: apiPaths.signup,
      data,
    }),
  );

export const useLogout = () =>
  useSessionChange<void>(() =>
    request(EmptyResponseSchema, {
      method: "post",
      url: apiPaths.logout,
    }),
  );
