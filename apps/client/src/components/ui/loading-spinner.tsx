import { cn } from "@/lib/cn";

const sizes = {
  md: "h-8 w-8",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
};

export default function LoadingSpinner({
  size = "xl",
  className,
}: {
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn(
        "text-primary-500 flex items-center justify-center",
        className,
      )}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={cn("animate-spin", sizes[size])}
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="flex h-screen w-screen items-center justify-center">
      <LoadingSpinner className="text-slate-600" />
    </div>
  );
}
