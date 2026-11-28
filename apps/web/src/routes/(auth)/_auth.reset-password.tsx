import { createFileRoute } from "@tanstack/react-router";

import { ResetPasswordForm } from "@/components/auth/recovery-forms";

export const Route = createFileRoute("/(auth)/_auth/reset-password")({
  component: ResetPasswordForm,
});
