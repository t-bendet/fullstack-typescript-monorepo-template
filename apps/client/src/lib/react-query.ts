import { normalizeError } from "@/lib/errors/errors";
import type { DefaultOptions } from "@tanstack/react-query";

export const queryConfig = {
  queries: {
    throwOnError: true,
    refetchOnWindowFocus: false,
    retry: (failureCount, error) =>
      failureCount < 2 && normalizeError(error).statusCode >= 500,
    staleTime: 60_000,
  },
} satisfies DefaultOptions;
