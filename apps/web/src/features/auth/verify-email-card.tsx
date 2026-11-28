import { Link } from "@tanstack/react-router";

import { FormFeedback } from "./form-feedback";

// States are driven by real backend outcomes: after the user clicks the
// email link, the service validates the token and redirects here with
// ?status=success or ?error=<code> (better-auth redirect contract).
export function VerifyEmailCard({ status, error }: { status?: string; error?: string }) {
  if (status === "success") {
    return (
      <FormFeedback variant="info" title="Email verified">
        Your work email is confirmed. You can now{" "}
        <Link to="/sign-in" className="font-medium underline underline-offset-4">
          sign in
        </Link>{" "}
        to your workspace.
      </FormFeedback>
    );
  }

  if (error) {
    return (
      <FormFeedback title="Verification link invalid">
        This link is invalid or has expired — links are single-use and short-lived.{" "}
        <Link to="/sign-in" className="font-medium underline underline-offset-4">
          Try signing in
        </Link>{" "}
        and we'll automatically send you a fresh one.
      </FormFeedback>
    );
  }

  return (
    <FormFeedback variant="info" title="Check your inbox">
      We've sent a verification link to your work email. Open it to activate your account — the link
      is single-use and expires shortly.
    </FormFeedback>
  );
}
