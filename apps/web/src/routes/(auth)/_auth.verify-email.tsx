import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { VerifyEmailCard } from "@/features/auth/verify-email-card";

export const Route = createFileRoute("/(auth)/_auth/verify-email")({
  validateSearch: (search: Record<string, unknown>): { status?: string; error?: string } => ({
    status: typeof search.status === "string" ? search.status : undefined,
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { status, error } = Route.useSearch();
  const verified = status === "success";

  return (
    <AuthCard
      title={verified ? "You're verified" : error ? "Verification failed" : "Check your inbox"}
      description={
        verified
          ? "Your email is confirmed."
          : error
            ? "The verification link didn't work."
            : "We'll send a verification link to your work email. Open it to activate your workspace."
      }
      footer={
        verified ? (
          <AuthFooterLink prompt="" to="/sign-in" label="Continue to sign in" />
        ) : (
          <AuthFooterLink prompt="Wrong email?" to="/sign-up" label="Start over" />
        )
      }
    >
      <VerifyEmailCard status={status} error={error} />
    </AuthCard>
  );
}
