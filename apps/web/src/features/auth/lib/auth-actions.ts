import type { ForgotPasswordInput, SignInInput, SignUpInput } from "@katha/contracts";

// The integration seam for auth-service (roadmap step 0.2). Forms depend on
// this interface, never on a concrete backend — when the service lands,
// integrating means implementing this one object with real server-function
// calls. Until then the honest stubs tell the truth: the interface is real,
// the backend is being built.

export type AuthResult = { ok: true } | { ok: false; code: string; message: string };

export interface AuthActions {
  signIn: (values: SignInInput) => Promise<AuthResult>;
  signUp: (values: SignUpInput) => Promise<AuthResult>;
  requestPasswordReset: (values: ForgotPasswordInput) => Promise<AuthResult>;
  resetPassword: (values: { password: string; token: string }) => Promise<AuthResult>;
  signInWithGoogle: () => Promise<AuthResult>;
}

const BACKEND_PENDING: AuthResult = {
  ok: false,
  code: "unavailable",
  message:
    "This activates with the auth backend, which is being built right now. This is the real interface, ahead of launch.",
};

function unavailable(): Promise<AuthResult> {
  return Promise.resolve(BACKEND_PENDING);
}

export const authActions: AuthActions = {
  signIn: unavailable,
  signUp: unavailable,
  requestPasswordReset: unavailable,
  resetPassword: unavailable,
  signInWithGoogle: unavailable,
};
