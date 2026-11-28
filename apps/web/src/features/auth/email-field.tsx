import type { Control, FieldPath, FieldValues } from "react-hook-form";

import { AuthFormField } from "./auth-form-field";
import { AuthInput } from "./auth-input";

// Shared email field — generic over any form shape that has an email, so one
// implementation serves sign-in, sign-up, and recovery. inputMode/autocorrect
// attributes tune the mobile keyboard instead of fighting it.
export function EmailField<T extends FieldValues & { email: string }>({
  control,
  label = "Email",
  autoComplete = "email",
}: {
  control: Control<T>;
  label?: string;
  autoComplete?: "email" | "username";
}) {
  return (
    <AuthFormField
      control={control}
      // TypeScript cannot reduce RHF's recursive Path<T> for an unresolved
      // generic, even though the { email: string } constraint guarantees it —
      // this cast is the documented community workaround, not a type dodge.
      name={"email" as FieldPath<T>}
      label={label}
    >
      {(field) => (
        <AuthInput
          {...field}
          type="email"
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          inputMode="email"
          placeholder="you@company.com"
        />
      )}
    </AuthFormField>
  );
}
