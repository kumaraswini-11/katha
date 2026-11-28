import { Alert, AlertDescription, AlertTitle } from "@katha/ui/components/shadcn-ui/alert";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import { Spinner } from "@katha/ui/components/shadcn-ui/spinner";
import type { ComponentProps, ReactNode } from "react";

// Form feedback chrome — a coupled pair kept together: the Alert-based live
// region for results, and the submit button with proper pending states.

export function FormFeedback({
  variant = "error",
  title,
  children,
  className,
}: {
  variant?: "error" | "info";
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Alert
      variant={variant === "error" ? "destructive" : "default"}
      role={variant === "error" ? "alert" : "status"}
      className={className}
    >
      {title ? <AlertTitle>{title}</AlertTitle> : null}
      <AlertDescription>{children}</AlertDescription>
    </Alert>
  );
}

export function SubmitButton({
  pending,
  pendingLabel,
  children,
  ...props
}: ComponentProps<typeof Button> & {
  pending: boolean;
  pendingLabel: string;
}) {
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending} {...props}>
      {pending ? (
        <>
          <Spinner aria-hidden role="presentation" /> {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
