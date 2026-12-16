import { Metadata } from "@/components/seo/metadata";
import { paths } from "@/config/paths";
import { loginInput } from "@repo/domain";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { Link } from "react-router";
import { useLogin } from "./api/mutations";
import { useAuthSubmit } from "./use-auth-submit";
import { AuthField, EmailField } from "./components/auth-field";
import { AuthCard } from "./components/auth-card";

function LoginPage() {
  const login = useLogin();
  const form = useForm({
    defaultValues: { email: "", password: "" },
    validationLogic: revalidateLogic(),
    validators: { onDynamic: loginInput },
    onSubmit: useAuthSubmit(login.mutateAsync, "Login Failed"),
  });
  return (
    <>
      <Metadata
        title="Login"
        description="Log in with your email address and password."
        noIndex
      />
      <AuthCard
        id="login-form"
        title="Welcome Back"
        description="Login with your account"
        submit="Login"
        pending={login.isPending}
        onSubmit={form.handleSubmit}
        alternative={
          <>
            Don&apos;t have an account? <Link to={paths.signup}>Sign up</Link>
          </>
        }
      >
        <form.Field name="email">
          {(field) => <EmailField field={field} />}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <AuthField
              field={field}
              type="password"
              label="Password"
              placeholder="Enter your password"
            >
              <a
                href="#"
                className="text-sm underline-offset-4 hover:underline"
              >
                Forgot your password?
              </a>
            </AuthField>
          )}
        </form.Field>
      </AuthCard>
    </>
  );
}

export { LoginPage as Component };
