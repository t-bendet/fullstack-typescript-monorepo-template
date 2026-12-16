import { Metadata } from "@/components/seo/metadata";
import { Button } from "@/components/ui/button";

export const MainErrorFallback = () => {
  return (
    <div
      className="flex h-screen w-screen flex-col items-center justify-center bg-neutral-800 text-red-500"
      role="alert"
    >
      <Metadata
        title="Application Error"
        description="The application could not load. Please try again."
        noIndex
      />
      <h2 className="text-lg font-semibold">Something went wrong</h2>
      <Button
        className="bg-primary-500 hover:bg-primary-400 mt-4"
        onClick={() => window.location.assign(window.location.origin)}
      >
        Refresh
      </Button>
    </div>
  );
};
