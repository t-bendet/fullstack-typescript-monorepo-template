import { Container } from "@/components/ui/container";
import { Metadata } from "@/components/seo/metadata";
import { Section } from "@/components/ui/section";

function HomePage() {
  return (
    <>
      <Metadata
        title="Home"
        description="A full-stack TypeScript starter with React, Express and session-based authentication."
      />
      <Container>
        <Section>
          <div className="py-20 text-center">
            <h1 className="mb-4 text-4xl font-bold">Welcome to the Template</h1>
            <p className="text-lg text-neutral-600 dark:text-neutral-400">
              This is a minimal template demonstrating authentication and
              navigation.
            </p>
            <p className="mt-4 text-neutral-600 dark:text-neutral-400">
              The navbar above shows categories and cart functionality. Try
              logging in or signing up to see protected features.
            </p>
          </div>
        </Section>
      </Container>
    </>
  );
}

export { HomePage as Component };
