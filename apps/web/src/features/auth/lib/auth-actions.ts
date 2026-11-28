import type { ForgotPasswordInput, SignInInput, SignUpInput } from "@katha/contracts";

import { createBetterAuthActions } from "./better-auth-actions";

// The integration seam: forms depend on this interface, never on a concrete
// backend. The default implementation talks to auth-service through the
// better-auth client; tests inject fakes through the same interface.

export type AuthResult = { ok: true } | { ok: false; code: string; message: string };

export interface AuthActions {
  signIn: (values: SignInInput) => Promise<AuthResult>;
  signUp: (values: SignUpInput) => Promise<AuthResult>;
  requestPasswordReset: (values: ForgotPasswordInput) => Promise<AuthResult>;
  resetPassword: (values: { password: string; token: string }) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
}

let instance: AuthActions | undefined;

// Lazy and client-only: createAuthClient must not be constructed during SSR.
function client(): AuthActions {
  instance ??= createBetterAuthActions();
  return instance;
}

export const authActions: AuthActions = {
  signIn: (values) => client().signIn(values),
  signUp: (values) => client().signUp(values),
  requestPasswordReset: (values) => client().requestPasswordReset(values),
  resetPassword: (values) => client().resetPassword(values),
  signInWithGoogle: () => client().signInWithGoogle(),
};
