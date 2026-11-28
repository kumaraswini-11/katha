import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { SignUpForm } from "@/features/auth/sign-up-form";

export const Route = createFileRoute("/(auth)/_auth/sign-up")({
  component: SignUpPage,
});

function SignUpPage() {
  return (
    <AuthCard
      title="Create your workspace"
      description="Set up your account to get started. Free during early access, no credit card required."
      footer={<AuthFooterLink prompt="Already have an account?" to="/sign-in" label="Sign in" />}
    >
      <SignUpForm />
    </AuthCard>
  );
}
