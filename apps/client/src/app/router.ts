import { performanceMiddleware } from "@/app/middleware/performance";
import { MainErrorFallback } from "@/components/errors/main";
import { RouteErrorBoundary } from "@/components/errors/route-error-boundary";
import { RootLayout } from "@/components/layouts/root-layout";
import { paths, authDestination } from "@/config/paths";
import { sessionQuery } from "@/features/auth/api/session";
import { categoriesQuery } from "@/features/categories/api/get-categories";
import type { QueryClient } from "@tanstack/react-query";
import { createBrowserRouter, redirect } from "react-router";

export const createAppRouter = (client: QueryClient) =>
  createBrowserRouter([
    {
      Component: RootLayout,
      ErrorBoundary: MainErrorFallback,
      middleware: [performanceMiddleware],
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
              ? redirect(
                  authDestination(
                    new URL(request.url).searchParams.get("redirectTo"),
                  ),
                )
              : null;
          },
          children: [
            { path: paths.login, lazy: () => import("./routes/auth/login") },
            { path: paths.signup, lazy: () => import("./routes/auth/signup") },
          ],
        },
      ],
    },
  ]);
