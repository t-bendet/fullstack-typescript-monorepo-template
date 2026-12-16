import { paths } from "@/config/paths";
import { ArrowLeft } from "lucide-react";
import { Link, Outlet } from "react-router";

export function Component() {
  return (
    <>
      <Link
        to={paths.home}
        className="mb-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-950"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to home
      </Link>
      <Outlet />
    </>
  );
}
