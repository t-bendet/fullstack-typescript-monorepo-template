import { performanceMiddleware } from "@/app/middleware/performance";
import { MainErrorFallback } from "@/components/errors/main";
import { RouteErrorBoundary } from "@/components/errors/route-error-boundary";
import { RootLayout } from "@/components/layouts/root-layout";
import { PageLoader } from "@/components/ui/loading-spinner";
import { paths, authReturnPath } from "@/config/paths";
import { sessionQuery } from "@/features/session";
import { categoriesQuery } from "@/features/categories/api/get-categories";
import type { QueryClient } from "@tanstack/react-query";
import { createBrowserRouter, redirect } from "react-router";

export const createAppRouter = (client: QueryClient) =>
  createBrowserRouter([
    {
      Component: RootLayout,
      HydrateFallback: PageLoader,
      ErrorBoundary: MainErrorFallback,
      middleware: import.meta.env.DEV ? [performanceMiddleware] : [],
      async loader() {
        await Promise.all([
          client.ensureQueryData(sessionQuery),
          client.prefetchQuery(categoriesQuery),
        ]);
        return null;
      },
      children: [
        {
          lazy: () => import("@/components/layouts/content-layout"),
          ErrorBoundary: MainErrorFallback,
          children: [
            {
              index: true,
              lazy: () => import("./routes/home"),
              ErrorBoundary: RouteErrorBoundary,
            },
            { path: "*", lazy: () => import("./routes/not-found") },
          ],
        },
        {
          lazy: () => import("@/components/layouts/auth-layout"),
          async loader({ request }) {
            const user = await client.ensureQueryData(sessionQuery);
            return user
              ? redirect(authReturnPath(new URL(request.url).searchParams))
              : null;
          },
          children: [
            { path: paths.login, lazy: () => import("@/features/auth/login") },
            {
              path: paths.signup,
              lazy: () => import("@/features/auth/signup"),
            },
          ],
        },
      ],
    },
  ]);
