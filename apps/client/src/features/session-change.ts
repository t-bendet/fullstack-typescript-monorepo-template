import type { UserDTO } from "@repo/domain";
import { mutationOptions, type QueryClient } from "@tanstack/react-query";

export const sessionKey = ["session"] as const;
export const privateQueryKey = ["private"] as const;
export const authMutationKey = ["auth"] as const;

export function sessionChangeOptions<T>(
  client: QueryClient,
  mutationFn: (input: T) => Promise<UserDTO | null>,
) {
  return mutationOptions({
    mutationKey: authMutationKey,
    scope: { id: "session" },
    mutationFn,
    async onSuccess(user) {
      await Promise.all([
        client.cancelQueries({ queryKey: sessionKey }),
        client.cancelQueries({ queryKey: privateQueryKey }),
      ]);
      client.removeQueries({ queryKey: privateQueryKey });
      client.setQueryData(sessionKey, user);
    },
  });
}
