import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { paths } from "@/config/paths";
import { ArrowLeft } from "lucide-react";
import { Link, Outlet } from "react-router";

function AuthLayout() {
  return (
    <main className="bg-muted flex min-h-svh flex-col items-center gap-6 px-6 pt-10 md:pt-26">
      <Container classes="w-full max-w-md">
        <Button variant="link" asChild className="mb-4 gap-2 px-0">
          <Link to={paths.home}>
            <ArrowLeft className="size-4" />
            Back to Home
          </Link>
        </Button>
      </Container>
      <Section classes="tracking-200 max-w-md min-w-xs">
        <Outlet />
      </Section>
    </main>
  );
}

export { AuthLayout as Component };
