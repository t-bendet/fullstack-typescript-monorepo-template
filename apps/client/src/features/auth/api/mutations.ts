import { cartKey, transferGuestCart } from "@/features/cart/api/cart-session";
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
import { authMutationKey, sessionQuery } from "@/features/session";

function useSessionChange<T>(
  mutationFn: (input: T) => Promise<UserDTO | null>,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authMutationKey,
    scope: { id: "session" },
    mutationFn,
    async onSuccess(user) {
      if (user) await transferGuestCart();
      await client.cancelQueries({ queryKey: sessionQuery.queryKey });
      client.removeQueries({ queryKey: cartKey });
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
