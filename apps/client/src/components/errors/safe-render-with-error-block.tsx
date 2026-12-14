import LoadingSpinner from "@/components/ui/loading-spinner";
import { isCriticalError, normalizeError } from "@/lib/errors/errors";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { PropsWithChildren, Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import ErrorBlock from "./error-block";

type TSafeRenderWithErrorBlockProps = {
  title: string;
  containerClasses?: string;
  fallback?: React.ReactNode;
};

export const SafeRenderWithErrorBlock = ({
  title,
  containerClasses,
  children,
  fallback,
}: PropsWithChildren<TSafeRenderWithErrorBlockProps>) => {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          FallbackComponent={({ error, resetErrorBoundary }) => {
            const normalizedError = normalizeError(error);
            if (isCriticalError(normalizedError)) {
              throw normalizedError;
            }
            return (
              <ErrorBlock
                title={title}
                message={normalizedError.message}
                onReset={resetErrorBoundary}
                containerClasses={containerClasses}
              />
            );
          }}
          onReset={reset}
        >
          <Suspense fallback={fallback ?? <LoadingSpinner />}>
            {children}
          </Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
};
