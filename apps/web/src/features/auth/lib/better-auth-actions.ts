import { createAuthClient } from "better-auth/client";

import type { AuthActions, AuthResult } from "./auth-actions";

// Real implementation of the seam — the honest-stub era ends here.
// Error codes map to user-safe copy at exactly one place; the forms never
// see raw backend codes.

type ClientError = { code?: string; status?: number; message?: string } | null;

const UNKNOWN_MESSAGE = "Something went wrong. Please try again.";

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Incorrect email or password.",
  email_not_verified: "Verify your email to sign in.",
  invalid_token: "This link is invalid or has expired.",
  already_exists: "An account with this email already exists. Try signing in instead.",
  unavailable: "We couldn't reach the server. Please try again in a moment.",
};

function toFailure(error: ClientError): AuthResult {
  const code =
    error?.code === "INVALID_EMAIL_OR_PASSWORD"
      ? "invalid_credentials"
      : error?.code === "EMAIL_NOT_VERIFIED"
        ? "email_not_verified"
        : error?.code === "INVALID_TOKEN"
          ? "invalid_token"
          : error?.code === "USER_ALREADY_EXISTS" ||
              error?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL"
            ? "already_exists"
            : !error?.status || error.status >= 500
              ? "unavailable"
              : "unknown";
  const message =
    error?.status === 429
      ? "Too many attempts. Please wait a minute and try again."
      : (MESSAGES[code] ?? UNKNOWN_MESSAGE);
  return { ok: false, code, message: message ?? UNKNOWN_MESSAGE };
}

async function run(call: () => Promise<{ error: ClientError }>): Promise<AuthResult> {
  try {
    const { error } = await call();
    return error ? toFailure(error) : { ok: true };
  } catch {
    return toFailure(null);
  }
}

export function createBetterAuthActions(): AuthActions {
  // Same-origin: the vite dev proxy forwards /api/auth/* to the service, so
  // no baseURL is needed and cookies stay first-party.
  const client = createAuthClient();
  // Email links must round-trip to the WEB origin, not the service — the
  // service redirects to these after validating tokens. Computed at call
  // time so the implementation stays environment-free.
  const webUrl = (path: string) =>
    `${typeof window !== "undefined" ? window.location.origin : ""}${path}`;

  return {
    signIn: ({ email, password }) => run(() => client.signIn.email({ email, password })),
    signUp: ({ name, email, password }) =>
      run(() =>
        client.signUp.email({
          name,
          email,
          password,
          callbackURL: webUrl("/verify-email?status=success"),
        }),
      ),
    requestPasswordReset: ({ email }) =>
      run(() => client.requestPasswordReset({ email, redirectTo: webUrl("/reset-password") })),
    resetPassword: ({ password, token }) =>
      run(() => client.resetPassword({ newPassword: password, token })),
    // signIn.social navigates the browser away — a successful result never
    // resolves back here; only pre-redirect failures surface to the button.
    signInWithGoogle: () =>
      run(() => client.signIn.social({ provider: "google", callbackURL: webUrl("/") })),
  };
}
