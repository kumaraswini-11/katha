import { createFileRoute } from "@tanstack/react-router";

import { AuthCard, AuthFooterLink } from "@/features/auth/auth-card";
import { SignInForm } from "@/features/auth/sign-in-form";

export const Route = createFileRoute("/(auth)/_auth/sign-in")({
  component: SignInPage,
});

function SignInPage() {
  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to continue to your workspace."
      footer={<AuthFooterLink prompt="New to Katha?" to="/sign-up" label="Create an account" />}
    >
      <SignInForm />
    </AuthCard>
  );
}
