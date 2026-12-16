import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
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
    <Card>
      <CardHeader className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id={id}
          aria-busy={pending}
          onSubmit={(event) => {
            event.preventDefault();
            void onSubmit();
          }}
        >
          <FieldGroup>
            {children}
            <Field>
              <Button type="submit" disabled={pending}>
                {pending ? "Please wait…" : submit}
              </Button>
              <FieldDescription className="text-center">
                {alternative}
              </FieldDescription>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
