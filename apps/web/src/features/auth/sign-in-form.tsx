import { zodResolver } from "@hookform/resolvers/zod";
import { type SignInInput, signInSchema } from "@katha/contracts";
import { FieldGroup } from "@katha/ui/components/shadcn-ui/field";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthFormField } from "./auth-form-field";
import { EmailField } from "./email-field";
import { FormFeedback, SubmitButton } from "./form-feedback";
import { type AuthActions, authActions as defaultActions } from "./lib/auth-actions";
import { OAuthButtons } from "./oauth-buttons";
import { PasswordInput } from "./password-input";

export function SignInForm({ actions = defaultActions }: { actions?: AuthActions }) {
  const navigate = useNavigate();
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<SignInInput>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: SignInInput) {
    setFailure(null);
    const result = await actions.signIn(values);
    if (!result.ok) {
      setFailure(result.message);
      return;
    }
    // No protected shell exists yet (0.4 completion) — home is the honest
    // destination for now; the session cookie is real either way.
    await navigate({ to: "/" });
  }

  return (
    <>
      <OAuthButtons actions={actions} />
      <form
        method="post"
        noValidate
        className="flex flex-col gap-5"
        onSubmit={form.handleSubmit(onSubmit)}
      >
        {failure ? <FormFeedback>{failure}</FormFeedback> : null}
        <FieldGroup>
          <EmailField control={form.control} autoComplete="username" />
          <AuthFormField
            control={form.control}
            name="password"
            label="Password"
            labelAside={
              <Link
                to="/forgot-password"
                className="-my-2 rounded-sm py-2 text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Forgot password?
              </Link>
            }
          >
            {(field) => <PasswordInput {...field} autoComplete="current-password" />}
          </AuthFormField>
        </FieldGroup>
        <SubmitButton pending={isSubmitting} pendingLabel="Signing in…">
          Sign in
        </SubmitButton>
      </form>
    </>
  );
}
