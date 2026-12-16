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
    onSubmit: useAuthSubmit(signup.mutateAsync, "Signup Failed"),
  });
  return (
    <>
      <Metadata
        title="Create Account"
        description="Create an account with your name, email address and password."
        noIndex
      />
      <AuthCard
        id="signup-form"
        title="Create your account"
        description="Enter your information to create your account"
        submit="Create Account"
        pending={signup.isPending}
        onSubmit={form.handleSubmit}
        alternative={
          <>
            Already have an account? <Link to={paths.login}>Login</Link>
          </>
        }
      >
        <form.Field name="name">
          {(field) => (
            <AuthField
              field={field}
              type="text"
              label="Full Name"
              placeholder="John Doe"
            />
          )}
        </form.Field>
        <form.Field name="email">
          {(field) => <EmailField field={field} />}
        </form.Field>
        <Field className="grid gap-4">
          <form.Field name="password">
            {(field) => (
              <AuthField field={field} type="password" label="Password" />
            )}
          </form.Field>
          <form.Field name="passwordConfirm">
            {(field) => (
              <AuthField
                field={field}
                type="password"
                label="Confirm Password"
              />
            )}
          </form.Field>
        </Field>
        <FieldDescription>
          Must be at least {signupInput.shape.password.minLength} characters
          long.
        </FieldDescription>
      </AuthCard>
    </>
  );
}

export { SignupPage as Component };
