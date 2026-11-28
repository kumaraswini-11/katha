import { Button } from "@katha/ui/components/shadcn-ui/button";
import { FieldSeparator } from "@katha/ui/components/shadcn-ui/field";
import { Spinner } from "@katha/ui/components/shadcn-ui/spinner";
import { useState } from "react";

import { GoogleLogo } from "./google-logo";
import { type AuthActions, authActions as defaultActions } from "./lib/auth-actions";

// OAuth entry points plus the email divider — FieldSeparator primitive owns
// the divider, not a hand-rolled approximation of it.
export function OAuthButtons({ actions = defaultActions }: { actions?: AuthActions }) {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleGoogle() {
    setPending(true);
    setNotice(null);
    const result = await actions.signInWithGoogle();
    setPending(false);
    if (!result.ok) {
      setNotice(result.message);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={handleGoogle}
      >
        {pending ? (
          <>
            <Spinner aria-hidden role="presentation" /> Connecting…
          </>
        ) : (
          <>
            <GoogleLogo /> Continue with Google
          </>
        )}
      </Button>
      {notice ? (
        <p role="status" className="text-center text-xs text-muted-foreground">
          {notice}
        </p>
      ) : null}
      <FieldSeparator className="my-1 [&_[data-slot=field-separator-content]]:bg-card">
        or continue with email
      </FieldSeparator>
    </div>
  );
}
