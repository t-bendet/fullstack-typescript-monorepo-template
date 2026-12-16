import { Metadata } from "@/components/seo/metadata";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { paths } from "@/config/paths";
import { useLogout } from "@/features/auth/api/mutations";
import { sessionQuery } from "@/features/session";
import { useToast } from "@/hooks/use-toast";
import { normalizeError } from "@/lib/errors";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "react-router";

export function Component() {
  const { data: user } = useSuspenseQuery(sessionQuery);
  const logout = useLogout();
  const toast = useToast();

  function handleLogout() {
    logout.mutate(undefined, {
      onError: (error) =>
        toast({
          title: "Logout failed",
          description: normalizeError(error).message,
          variant: "destructive",
        }),
    });
  }

  return (
    <Card className="p-6 text-center sm:p-9">
      <Metadata title="Home" description="Log in or create an account." />
      <img
        src="/favicon.svg"
        alt=""
        width="40"
        height="40"
        className="mx-auto mb-5"
      />
      <h1 className="text-2xl font-semibold tracking-tight wrap-anywhere">
        {user ? `Welcome, ${user.name}` : "Welcome"}
      </h1>
      <p className="mt-2 text-sm wrap-anywhere text-slate-600">
        {user
          ? `Signed in as ${user.email}`
          : "Log in to your account or create a new one."}
      </p>
      <div className="mt-7 grid gap-3 sm:auto-cols-fr sm:grid-flow-col">
        {user ? (
          <Button onClick={handleLogout} disabled={logout.isPending}>
            {logout.isPending ? "Logging out…" : "Log out"}
          </Button>
        ) : (
          <>
            <Button asChild>
              <Link to={paths.login}>Log in</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to={paths.signup}>Sign up</Link>
            </Button>
          </>
        )}
      </div>
    </Card>
  );
}
