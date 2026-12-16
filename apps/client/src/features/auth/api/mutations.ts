import { sessionChangeOptions } from "@/features/session-change";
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

function useSessionChange<T>(
  mutationFn: (input: T) => Promise<UserDTO | null>,
) {
  return useMutation(sessionChangeOptions(useQueryClient(), mutationFn));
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
