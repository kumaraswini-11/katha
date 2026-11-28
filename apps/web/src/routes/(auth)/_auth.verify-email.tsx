import { createFileRoute } from "@tanstack/react-router";

import { VerifyEmailCard } from "@/components/auth/recovery-forms";

export const Route = createFileRoute("/(auth)/_auth/verify-email")({
  component: VerifyEmailCard,
});
