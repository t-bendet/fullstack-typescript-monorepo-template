import { MainErrorFallback } from "@/components/errors/main";
import LoadingSpinner from "@/components/ui/loading-spinner";
import { RouterProvider } from "react-router";
import { createAppRouter } from "./router";
import { Toaster } from "@/components/ui/toaster";
import { queryConfig } from "@/lib/react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as React from "react";
import { ErrorBoundary } from "react-error-boundary";
const ReactQueryDevtoolsLazy = React.lazy(() =>
  import("@tanstack/react-query-devtools").then((m) => ({
    default: m.ReactQueryDevtools,
  })),
);

const queryClient = new QueryClient({ defaultOptions: queryConfig });
const router = createAppRouter(queryClient);

export function App() {
  return (
    <React.Suspense
      fallback={
        <div className="flex h-screen w-screen items-center justify-center">
          <LoadingSpinner className="text-slate-600" />
        </div>
      }
    >
      <ErrorBoundary FallbackComponent={MainErrorFallback}>
        <QueryClientProvider client={queryClient}>
          {import.meta.env.DEV && (
            <React.Suspense fallback={null}>
              <ReactQueryDevtoolsLazy />
            </React.Suspense>
          )}
          <Toaster>
            <RouterProvider router={router} />
          </Toaster>
        </QueryClientProvider>
      </ErrorBoundary>
    </React.Suspense>
  );
}
