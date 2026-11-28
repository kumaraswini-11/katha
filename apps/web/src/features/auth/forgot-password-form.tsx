import { zodResolver } from "@hookform/resolvers/zod";
import { type ForgotPasswordInput, forgotPasswordSchema } from "@katha/contracts";
import { FieldGroup } from "@katha/ui/components/shadcn-ui/field";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { EmailField } from "./email-field";
import { FormFeedback, SubmitButton } from "./form-feedback";
import { type AuthActions, authActions as defaultActions } from "./lib/auth-actions";

export function ForgotPasswordForm({ actions = defaultActions }: { actions?: AuthActions }) {
  const [failure, setFailure] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onTouched",
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: ForgotPasswordInput) {
    setFailure(null);
    const result = await actions.requestPasswordReset(values);
    if (!result.ok) {
      setFailure(result.message);
      return;
    }
    setSentTo(values.email);
  }

  // Enumeration-safe by construction: the confirmation never reveals
  // whether the address exists — same words either way (OWASP uniform response).
  if (sentTo) {
    return (
      <FormFeedback variant="info" title="Check your inbox">
        If an account exists for {sentTo}, we've sent a reset link. It expires shortly and can only
        be used once.
      </FormFeedback>
    );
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
        <EmailField control={form.control} />
      </FieldGroup>
      <SubmitButton pending={isSubmitting} pendingLabel="Sending link…">
        Send reset link
      </SubmitButton>
    </form>
  );
}
