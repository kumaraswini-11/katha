import { zodResolver } from "@hookform/resolvers/zod";
import { type SignInInput, type SignUpInput, signInSchema, signUpSchema } from "@katha/contracts";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@katha/ui/components/shadcn-ui/field";
import { Input } from "@katha/ui/components/shadcn-ui/input";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { type UseFormRegisterReturn, useForm } from "react-hook-form";

import {
  AuthCard,
  AuthDivider,
  AuthLink,
  AuthStatusMessage,
  BACKEND_PENDING_MESSAGE,
  GoogleButton,
  PasswordInput,
} from "./shared";

// Presentational credentials forms — the real interface ahead of launch.
// Validation is real (shared zod contracts + react-hook-form); submission is
// honest about the state of the world: auth-service (step 0.2) does not exist
// yet, so instead of pretending to create a session we say exactly that.
//
// Sign-in and sign-up are separate single-responsibility forms sharing
// field-level compositions; UseFormRegisterReturn is field-shape independent,
// which keeps the shared fields fully type-safe without assertions.

function EmailField({
  label = "Email",
  registration,
  error,
}: {
  label?: string;
  registration: UseFormRegisterReturn;
  error?: { message?: string };
}) {
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor="email">{label}</FieldLabel>
      <Input
        id="email"
        type="email"
        autoComplete="email"
        placeholder="you@company.com"
        aria-invalid={!!error}
        {...registration}
      />
      <FieldError errors={error ? [error] : []} />
    </Field>
  );
}

function SubmitButton({ children }: { children: React.ReactNode }) {
  return (
    <Button type="submit" className="mt-5 w-full" size="lg">
      {children}
    </Button>
  );
}

function usePendingSubmit() {
  const [submitted, setSubmitted] = useState(false);
  return { submitted, onValid: () => setSubmitted(true) };
}

function SignInForm() {
  const { submitted, onValid } = usePendingSubmit();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignInInput>({ resolver: zodResolver(signInSchema) });

  return (
    <AuthCard
      title="Welcome back"
      description="Sign in to continue to your workspace."
      footer={
        <>
          New to Katha? <AuthLink to="/sign-up">Create an account</AuthLink>
        </>
      }
    >
      <GoogleButton />
      <AuthDivider />
      <form method="post" onSubmit={handleSubmit(onValid)} noValidate>
        <FieldGroup>
          <EmailField registration={register("email")} error={errors.email} />
          <Field data-invalid={!!errors.password}>
            <span className="flex items-center justify-between">
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <Link
                to="/forgot-password"
                className="rounded-sm text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                Forgot password?
              </Link>
            </span>
            <PasswordInput
              id="password"
              autoComplete="current-password"
              invalid={!!errors.password}
              {...register("password")}
            />
            <FieldError errors={errors.password ? [errors.password] : []} />
          </Field>
        </FieldGroup>
        <SubmitButton>Sign in</SubmitButton>
      </form>
      {submitted ? <AuthStatusMessage>{BACKEND_PENDING_MESSAGE}</AuthStatusMessage> : null}
    </AuthCard>
  );
}

function SignUpForm() {
  const { submitted, onValid } = usePendingSubmit();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignUpInput>({ resolver: zodResolver(signUpSchema) });

  return (
    <AuthCard
      title="Create your workspace"
      description="Set up your account to get started. Free during early access, no credit card required."
      footer={
        <>
          Already have an account? <AuthLink to="/sign-in">Sign in</AuthLink>
        </>
      }
    >
      <GoogleButton />
      <AuthDivider />
      <form method="post" onSubmit={handleSubmit(onValid)} noValidate>
        <FieldGroup>
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="name">Full name</FieldLabel>
            <Input
              id="name"
              autoComplete="name"
              placeholder="Ada Lovelace"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            <FieldError errors={errors.name ? [errors.name] : []} />
          </Field>
          <EmailField label="Work email" registration={register("email")} error={errors.email} />
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <PasswordInput
              id="password"
              autoComplete="new-password"
              invalid={!!errors.password}
              {...register("password")}
            />
            {errors.password ? null : <FieldDescription>At least 8 characters.</FieldDescription>}
            <FieldError errors={errors.password ? [errors.password] : []} />
          </Field>
        </FieldGroup>
        <SubmitButton>Create workspace</SubmitButton>
      </form>
      {submitted ? <AuthStatusMessage>{BACKEND_PENDING_MESSAGE}</AuthStatusMessage> : null}
    </AuthCard>
  );
}

export function CredentialsForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  return mode === "sign-up" ? <SignUpForm /> : <SignInForm />;
}
