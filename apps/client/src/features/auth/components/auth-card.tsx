import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Container } from "@/components/ui/container";
import { Field, FieldDescription, FieldGroup } from "@/components/ui/field";
import type { ReactNode } from "react";

type AuthCardProps = {
  id: string;
  title: string;
  description: string;
  submit: string;
  alternative: ReactNode;
  children: ReactNode;
  pending: boolean;
  onSubmit: () => Promise<void>;
};

export function AuthCard({
  id,
  title,
  description,
  submit,
  alternative,
  children,
  pending,
  onSubmit,
}: AuthCardProps) {
  return (
    <Container classes="flex flex-col gap-6">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            id={id}
            onSubmit={(event) => {
              event.preventDefault();
              void onSubmit();
            }}
          >
            <FieldGroup>
              {children}
              <Field>
                <Button type="submit" disabled={pending}>
                  {submit}
                </Button>
                <FieldDescription className="text-primary-500 text-center">
                  {alternative}
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </Container>
  );
}
