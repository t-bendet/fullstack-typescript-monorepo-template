import { Metadata } from "@/components/seo/metadata";
import { Button } from "@/components/ui/button";

export const MainErrorFallback = () => {
  return (
    <div
      className="flex min-h-dvh flex-col items-center justify-center px-4 text-center"
      role="alert"
    >
      <Metadata
        title="Application Error"
        description="The application could not load. Please try again."
        noIndex
      />
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <Button className="mt-4" onClick={() => window.location.reload()}>
        Refresh
      </Button>
    </div>
  );
};
