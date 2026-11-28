import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { VerifyEmailCard } from "@/features/auth/verify-email-card";

export const Route = createFileRoute("/(auth)/_auth/verify-email")({
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  return (
    <AuthCard
      title="Check your inbox"
      description="We'll send a verification link to your work email. Open it to activate your workspace."
      footer={<AuthFooterLink prompt="Wrong email?" to="/sign-up" label="Start over" />}
    >
      <VerifyEmailCard />
    </AuthCard>
  );
}
