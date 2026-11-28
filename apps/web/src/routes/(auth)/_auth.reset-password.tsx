import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { FormFeedback } from "@/features/auth/form-feedback";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

// The service redirects here with ?token= after validating the email link —
// or ?error= when the link is invalid/expired (better-auth contract).
export const Route = createFileRoute("/(auth)/_auth/reset-password")({
  validateSearch: (search: Record<string, unknown>): { token?: string; error?: string } => ({
    token: typeof search.token === "string" ? search.token : undefined,
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { token, error } = Route.useSearch();

  if (!token || error) {
    return (
      <AuthCard
        title="Link invalid or expired"
        description="Reset links are single-use and short-lived."
        footer={
          <AuthFooterLink
            prompt="Still locked out?"
            to="/forgot-password"
            label="Request a new link"
          />
        }
      >
        <FormFeedback title="This reset link can't be used">
          It may have expired or already been used. Request a fresh one — it only takes a moment.
        </FormFeedback>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Choose a new password"
      description="Pick a strong password you haven't used elsewhere."
      footer={<AuthFooterLink prompt="Remembered it?" to="/sign-in" label="Back to sign in" />}
    >
      <ResetPasswordForm token={token} />
    </AuthCard>
  );
}
