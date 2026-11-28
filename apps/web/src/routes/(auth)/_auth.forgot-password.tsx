import { createFileRoute } from "@tanstack/react-router";

import { ForgotPasswordForm } from "@/components/auth/recovery-forms";

export const Route = createFileRoute("/(auth)/_auth/forgot-password")({
  component: ForgotPasswordForm,
});
