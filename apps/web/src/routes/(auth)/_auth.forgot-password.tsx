import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { ForgotPasswordForm } from "@/features/auth/forgot-password-form";

export const Route = createFileRoute("/(auth)/_auth/forgot-password")({
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to reset it."
      footer={<AuthFooterLink prompt="Remembered it?" to="/sign-in" label="Back to sign in" />}
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
