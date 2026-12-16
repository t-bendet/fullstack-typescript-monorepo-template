import { authMutationKey } from "@/features/session-change";
import { sessionQuery } from "@/features/session";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import {
  Outlet,
  ScrollRestoration,
  useLocation,
  useNavigation,
} from "react-router";
import LoadingSpinner from "../ui/loading-spinner";

export function RootLayout() {
  const isFetching = useIsFetching({ queryKey: sessionQuery.queryKey });
  const isMutating = useIsMutating({ mutationKey: authMutationKey });
  const navigation = useNavigation();
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      {isFetching + isMutating > 0 || navigation.state !== "idle" ? (
        <LoadingSpinner className="fixed top-4 right-4" />
      ) : null}
      <ScrollRestoration />
      <main
        ref={main}
        tabIndex={-1}
        className="grid min-h-dvh place-items-center px-4 py-10 outline-none"
      >
        <div className="w-full max-w-md min-w-0">
          <Outlet />
        </div>
      </main>
    </>
  );
}
