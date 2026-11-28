import { createFileRoute } from "@tanstack/react-router";

import { CredentialsForm } from "@/components/auth/credentials-form";

export const Route = createFileRoute("/(auth)/_auth/sign-up")({
  head: () => ({ meta: [{ title: "Create your workspace — Katha" }] }),
  component: function SignUpPage() {
    return <CredentialsForm mode="sign-up" />;
  },
});
