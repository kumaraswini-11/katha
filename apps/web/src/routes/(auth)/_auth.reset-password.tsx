import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { ResetPasswordForm } from "@/features/auth/reset-password-form";

export const Route = createFileRoute("/(auth)/_auth/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  return (
    <AuthCard
      title="Choose a new password"
      description="Pick a strong password you haven't used elsewhere."
      footer={<AuthFooterLink prompt="Remembered it?" to="/sign-in" label="Back to sign in" />}
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
