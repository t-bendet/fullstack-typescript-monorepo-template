import { Link } from "react-router";
import { paths } from "@/config/paths";
import { Button } from "@/components/ui/button";
import { Metadata } from "@/components/seo/metadata";

export function Component() {
  return (
    <div className="text-center">
      <Metadata
        title="Page not found"
        description="The requested page could not be found."
        noIndex
      />
      <p className="text-sm font-medium text-slate-600">404</p>
      <h1 className="mt-2 mb-6 text-2xl font-semibold">Page not found</h1>
      <Button asChild>
        <Link to={paths.home} replace>
          Back to home
        </Link>
      </Button>
    </div>
  );
}
