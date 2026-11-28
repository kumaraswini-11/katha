import { createFileRoute } from "@tanstack/react-router";

import { CredentialsForm } from "@/components/auth/credentials-form";

export const Route = createFileRoute("/(auth)/_auth/sign-in")({
  head: () => ({ meta: [{ title: "Sign in — Katha" }] }),
  component: function SignInPage() {
    return <CredentialsForm mode="sign-in" />;
  },
});
