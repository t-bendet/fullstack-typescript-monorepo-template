import { Metadata } from "@/components/seo/metadata";
import { Field, FieldDescription } from "@/components/ui/field";
import { paths } from "@/config/paths";
import { signupInput } from "@repo/domain";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { Link } from "react-router";
import { useSignup } from "./api/mutations";
import { useAuthSubmit } from "./use-auth-submit";
import { AuthField, EmailField } from "./components/auth-field";
import { AuthCard } from "./components/auth-card";

function SignupPage() {
  const signup = useSignup();
  const form = useForm({
    defaultValues: { name: "", email: "", password: "", passwordConfirm: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: signupInput },
    onSubmit: useAuthSubmit(signup.mutateAsync, "Signup failed"),
  });
  return (
    <>
      <Metadata
        title="Create account"
        description="Create an account with your name, email address and password."
        noIndex
      />
      <AuthCard
        id="signup-form"
        title="Create your account"
        description="Sign up with your name and email."
        submit="Create account"
        pending={signup.isPending}
        onSubmit={form.handleSubmit}
        alternative={
          <>
            Already have an account? <Link to={paths.login}>Log in</Link>
          </>
        }
      >
        <form.Field name="name">
          {(field) => (
            <AuthField
              field={field}
              type="text"
              label="Full name"
              autoComplete="name"
            />
          )}
        </form.Field>
        <form.Field name="email">
          {(field) => <EmailField field={field} />}
        </form.Field>
        <Field className="grid gap-4">
          <form.Field name="password">
            {(field) => (
              <AuthField
                field={field}
                type="password"
                autoComplete="new-password"
                hintId="password-hint"
                label="Password"
              />
            )}
          </form.Field>
          <form.Field name="passwordConfirm">
            {(field) => (
              <AuthField
                field={field}
                type="password"
                autoComplete="new-password"
                hintId="password-hint"
                label="Confirm password"
              />
            )}
          </form.Field>
        </Field>
        <FieldDescription id="password-hint">
          Use {signupInput.shape.password.minLength} to{" "}
          {signupInput.shape.password.maxLength} characters for your password.
        </FieldDescription>
      </AuthCard>
    </>
  );
}

export { SignupPage as Component };
