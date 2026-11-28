import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ForgotPasswordInput,
  forgotPasswordSchema,
  type ResetPasswordInput,
  resetPasswordSchema,
} from "@katha/contracts";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@katha/ui/components/shadcn-ui/field";
import { Input } from "@katha/ui/components/shadcn-ui/input";
import { useState } from "react";
import { useForm } from "react-hook-form";

import {
  AuthCard,
  AuthLink,
  AuthStatusMessage,
  BACKEND_PENDING_MESSAGE,
  PasswordInput,
} from "./shared";

// Recovery flow forms — same honest-presentational contract as credentials:
// real validation via shared zod contracts, truthful feedback on submit.

const backToSignIn = (
  <>
    Remembered it? <AuthLink to="/sign-in">Back to sign in</AuthLink>
  </>
);

function usePendingSubmit() {
  const [submitted, setSubmitted] = useState(false);
  return { submitted, onValid: () => setSubmitted(true) };
}

export function ForgotPasswordForm() {
  const { submitted, onValid } = usePendingSubmit();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your email and we'll send you a link to reset it."
      footer={backToSignIn}
    >
      <form method="post" onSubmit={handleSubmit(onValid)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError errors={errors.email ? [errors.email] : []} />
          </Field>
        </FieldGroup>
        <Button type="submit" className="mt-5 w-full" size="lg">
          Send reset link
        </Button>
      </form>
      {submitted ? <AuthStatusMessage>{BACKEND_PENDING_MESSAGE}</AuthStatusMessage> : null}
    </AuthCard>
  );
}

export function ResetPasswordForm() {
  const { submitted, onValid } = usePendingSubmit();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  return (
    <AuthCard
      title="Choose a new password"
      description="Enter a new password for your workspace account."
      footer={backToSignIn}
    >
      <form method="post" onSubmit={handleSubmit(onValid)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">New password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? null : <FieldDescription>At least 8 characters.</FieldDescription>}
            <FieldError errors={errors.password ? [errors.password] : []} />
          </Field>
          <Field data-invalid={!!errors.confirmPassword}>
            <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
            <FieldError errors={errors.confirmPassword ? [errors.confirmPassword] : []} />
          </Field>
        </FieldGroup>
        <Button type="submit" className="mt-5 w-full" size="lg">
          Reset password
        </Button>
      </form>
      {submitted ? <AuthStatusMessage>{BACKEND_PENDING_MESSAGE}</AuthStatusMessage> : null}
    </AuthCard>
  );
}

export function VerifyEmailCard() {
  return (
    <AuthCard
      title="Check your inbox"
      description="We'll send a verification link to your work email. Open it to activate your workspace."
      footer={
        <>
          Wrong email? <AuthLink to="/sign-up">Start over</AuthLink>
        </>
      }
    >
      <AuthStatusMessage>
        Email verification activates with the auth backend, which is being built right now.
      </AuthStatusMessage>
    </AuthCard>
  );
}
