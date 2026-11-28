import { zodResolver } from "@hookform/resolvers/zod";
import { type ResetPasswordInput, resetPasswordSchema } from "@katha/contracts";
import { FieldGroup } from "@katha/ui/components/shadcn-ui/field";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthFormField } from "./auth-form-field";
import { FormFeedback, SubmitButton } from "./form-feedback";
import { type AuthActions, authActions as defaultActions } from "./lib/auth-actions";
import { PasswordInput } from "./password-input";

export function ResetPasswordForm({ actions = defaultActions }: { actions?: AuthActions }) {
  const [failure, setFailure] = useState<string | null>(null);
  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: ResetPasswordInput) {
    setFailure(null);
    // Token wiring arrives with auth-service — the real flow reads it from
    // the email link's search params and strips it from the URL after use.
    const result = await actions.resetPassword({ password: values.password, token: "" });
    if (!result.ok) {
      setFailure(result.message);
    }
  }

  return (
    <form
      method="post"
      noValidate
      className="flex flex-col gap-5"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      {failure ? <FormFeedback>{failure}</FormFeedback> : null}
      <FieldGroup>
        <AuthFormField
          control={form.control}
          name="password"
          label="New password"
          description="At least 8 characters."
        >
          {(field) => <PasswordInput {...field} autoComplete="new-password" />}
        </AuthFormField>
        <AuthFormField control={form.control} name="confirmPassword" label="Confirm password">
          {(field) => <PasswordInput {...field} autoComplete="new-password" />}
        </AuthFormField>
      </FieldGroup>
      <SubmitButton pending={isSubmitting} pendingLabel="Updating password…">
        Reset password
      </SubmitButton>
    </form>
  );
}
