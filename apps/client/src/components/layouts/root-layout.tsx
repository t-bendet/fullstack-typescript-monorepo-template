import { authMutationKey } from "@/features/session-change";
import { sessionQuery } from "@/features/session";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { Outlet, ScrollRestoration } from "react-router";
import LoadingSpinner from "../ui/loading-spinner";

export function RootLayout() {
  const isFetching = useIsFetching({ queryKey: sessionQuery.queryKey });
  const isMutating = useIsMutating({ mutationKey: authMutationKey });

  const isLoading = isFetching + isMutating > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      {isLoading && (
        <div className="absolute top-0 left-0 z-50 w-full bg-black/10">
          <div className="flex h-screen w-full items-center justify-center">
            <LoadingSpinner size="xl" />
          </div>
        </div>
      )}
      <ScrollRestoration />
      <Outlet />
    </div>
  );
}
