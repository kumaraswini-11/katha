import { createLogger } from "@katha/logger";
import {
  ResetPasswordEmail,
  SignUpAttemptEmail,
  VerifyEmail,
  WelcomeEmail,
} from "@katha/transactional";
import { hash, type Options, verify } from "@node-rs/argon2";
import { render } from "@react-email/render";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { createElement } from "react";

import { loadConfig } from "./config.js";
import { getDb } from "./db/index.js";
import { createSmtpSender } from "./email/sender.js";

// Module-scope instance — the shape the official Better Auth CLI expects
// (`auth` export discoverable for schema generation). The service is
// env-driven in every environment, so dependency injection would buy
// nothing here; buildServer still takes the instance as a parameter for
// route-level testing.
//
// Identity only: credentials, sessions, OAuth, verification. No
// organization plugin — membership belongs to workspace-service by
// blueprint (membership has exactly one owner).

const config = loadConfig();
const { db } = getDb(config);
const emailSender = createSmtpSender(config);
const logger = createLogger({ service: "auth" });

// Welcome email — exactly once per user, at the moment the account becomes
// active. Two paths converge on this one function:
//   credential sign-up → verification completes → afterEmailVerification
//   OAuth sign-up      → user row created pre-verified → databaseHooks
async function sendWelcomeEmail(user: { email: string; name: string }): Promise<void> {
  try {
    await emailSender.send({
      to: user.email,
      subject: "Welcome to Katha",
      html: await render(createElement(WelcomeEmail, { name: user.name, url: config.WEB_ORIGIN })),
    });
  } catch (error) {
    // Failure-isolated by design: the welcome is secondary — a dead SMTP
    // must never 500 a verification redirect or OAuth sign-up. Logged with
    // no PII beyond the fact of failure; the user itself is already saved.
    logger.error({ err: error }, "welcome email delivery failed");
  }
}

// Enumeration-defense notification — same failure isolation as the welcome:
// secondary email, must never break the (deliberately fake) sign-up response.
async function sendSignUpAttemptEmail(user: { email: string; name: string }): Promise<void> {
  try {
    await emailSender.send({
      to: user.email,
      subject: "Someone tried to sign up with your email",
      html: await render(
        createElement(SignUpAttemptEmail, {
          name: user.name,
          url: `${config.WEB_ORIGIN}/sign-in`,
        }),
      ),
    });
  } catch (error) {
    logger.error({ err: error }, "sign-up-attempt email delivery failed");
  }
}

// Argon2id parameters — the "how expensive is one password guess" knobs.
// Argon2id (OWASP first choice, Password Hashing Competition winner) beats the
// scrypt default on resistance to GPU/ASIC time-memory-tradeoff attacks. These
// are the documented reference values, deliberately above the RFC 9106 floor
// (19 MiB/2/1): 64 MiB memory per hash is what makes parallel cracking costly.
// Chosen once, before real users — hashes are not portable across algorithms,
// so changing this later means re-hash-on-sign-in migration, not a config flip.
const argon2Options: Options = {
  memoryCost: 65536, // 64 MiB
  timeCost: 3,
  parallelism: 1,
  outputLen: 32,
  algorithm: 2, // Argon2id
};

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg" }),
  trustedOrigins: [config.WEB_ORIGIN],
  socialProviders: {
    google: {
      clientId: config.GOOGLE_CLIENT_ID,
      clientSecret: config.GOOGLE_CLIENT_SECRET,
    },
  },
  account: {
    // Provider tokens are bearer credentials — they must not sit in the
    // account table as plaintext even though we only use Google for
    // identity today. AES-256-GCM, keyed from BETTER_AUTH_SECRET.
    encryptOAuthTokens: true,
  },
  emailAndPassword: {
    enabled: true,
    // Credential sign-in is blocked until the email is verified — OAuth is
    // unaffected (provider emails arrive pre-verified). Unverified sign-in
    // attempts receive a fresh verification email automatically.
    requireEmailVerification: true,
    // A reset must kill every existing session — otherwise a stolen session
    // survives the exact action the user took to evict it. The UI copy
    // promises this; the option makes the copy true.
    revokeSessionsOnPasswordReset: true,
    password: {
      // Argon2id over the scrypt default — OWASP first choice, PHC winner.
      // Parameters are the documented reference values, exceeding the RFC
      // 9106 minimums. Switched before real users exist: hashes are not
      // portable across algorithms, so this decision locks in now.
      hash: (password) => hash(password, argon2Options),
      verify: ({ password, hash: storedHash }) => verify(storedHash, password, argon2Options),
    },
    // Duplicate sign-ups get a fake success response (enumeration defense —
    // indistinguishable, timing-safe). The real owner is told the truth here.
    onExistingUserSignUp: async ({ user }) => {
      await sendSignUpAttemptEmail(user);
    },
    // Password bounds mirror @katha/contracts exactly (min 8, max 128) —
    // Better Auth's defaults already match; the contract is the source.
    sendResetPassword: async ({ user, url }) => {
      await emailSender.send({
        to: user.email,
        subject: "Reset your Katha password",
        html: await render(createElement(ResetPasswordEmail, { name: user.name, url })),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    // A blocked unverified sign-in sends a fresh verification email — this
    // is what makes the invalid-link recovery path real without a dedicated
    // resend UI. Rate limiting (global + better-auth built-in) bounds abuse;
    // the mail itself carries no secret beyond the link the owner expects.
    sendOnSignIn: true,
    afterEmailVerification: async (user) => {
      await sendWelcomeEmail(user);
    },
    sendVerificationEmail: async ({ user, url }) => {
      await emailSender.send({
        to: user.email,
        subject: "Verify your Katha email",
        html: await render(createElement(VerifyEmail, { name: user.name, url })),
      });
    },
  },
  databaseHooks: {
    session: {
      create: {
        // Security audit trail: every sign-in is a security event. IP and
        // user-agent are audit data, not secrets — passwords/tokens/cookies
        // stay redacted by the logger's built-in paths. Failures here must
        // never block authentication, hence the isolation.
        after: async (session, request) => {
          try {
            const headers = request?.headers;
            logger.info(
              {
                event: "session.created",
                userId: session.userId,
                ip: headers?.get?.("x-forwarded-for") ?? undefined,
                userAgent: headers?.get?.("user-agent") ?? undefined,
              },
              "session created",
            );
          } catch (error) {
            logger.error({ err: error }, "session audit logging failed");
          }
        },
      },
    },
    user: {
      create: {
        // OAuth sign-ups arrive with emailVerified already true — no
        // verification round-trip exists for them, so the welcome goes here.
        // Credential users are false here; their welcome is sent by
        // afterEmailVerification instead. The two hooks are mutually
        // exclusive per account, which is what keeps it exactly-once.
        after: async (user) => {
          if (user.emailVerified) {
            await sendWelcomeEmail(user);
          }
        },
      },
    },
  },
  rateLimit: { enabled: true },
});
