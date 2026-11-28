import { zodResolver } from "@hookform/resolvers/zod";
import { type SignUpInput, signUpSchema } from "@katha/contracts";
import { FieldGroup } from "@katha/ui/components/shadcn-ui/field";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthFormField } from "./auth-form-field";
import { AuthInput } from "./auth-input";
import { EmailField } from "./email-field";
import { FormFeedback, SubmitButton } from "./form-feedback";
import { type AuthActions, authActions as defaultActions } from "./lib/auth-actions";
import { OAuthButtons } from "./oauth-buttons";
import { PasswordInput } from "./password-input";

export function SignUpForm({ actions = defaultActions }: { actions?: AuthActions }) {
  const navigate = useNavigate();
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<SignUpInput>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: "", email: "", password: "" },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: SignUpInput) {
    setFailure(null);
    const result = await actions.signUp(values);
    if (!result.ok) {
      setFailure(result.message);
      return;
    }
    await navigate({ to: "/verify-email" });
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
          <AuthFormField control={form.control} name="name" label="Full name">
            {(field) => (
              <AuthInput {...field} type="text" autoComplete="name" placeholder="Ada Lovelace" />
            )}
          </AuthFormField>
          <EmailField control={form.control} label="Work email" />
          <AuthFormField
            control={form.control}
            name="password"
            label="Password"
            description="At least 8 characters."
          >
            {(field) => <PasswordInput {...field} autoComplete="new-password" />}
          </AuthFormField>
        </FieldGroup>
        <SubmitButton pending={isSubmitting} pendingLabel="Creating workspace…">
          Create workspace
        </SubmitButton>
      </form>
    </>
  );
}
