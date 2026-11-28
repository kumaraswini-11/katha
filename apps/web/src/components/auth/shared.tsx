import { Button } from '@katha/ui/components/shadcn-ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@katha/ui/components/shadcn-ui/card';
import { Input } from '@katha/ui/components/shadcn-ui/input';
import { cn } from '@katha/ui/lib/utils';
import { Link } from '@tanstack/react-router';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { GoogleLogo } from './google-logo';

// Shared auth building blocks. Everything here is presentational and honest:
// no authentication logic exists yet — auth-service (step 0.2) owns that.

// One card shell for every auth screen — sizing, spacing rhythm, and the
// muted footer strip stay consistent because they live in exactly one place.
export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-sm [--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="text-xl">
          <h1 className="contents">{title}</h1>
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>{children}</CardContent>
      <CardFooter className="justify-center border-t bg-muted/40 py-4">
        <p className="text-muted-foreground text-sm">{footer}</p>
      </CardFooter>
    </Card>
  );
}

type AuthRoute = '/sign-in' | '/sign-up' | '/forgot-password' | '/reset-password' | '/verify-email';

export function AuthLink({ to, children }: { to: AuthRoute; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </Link>
  );
}

// Honest feedback shown after a valid submit — the form works, the backend
// simply does not exist yet, and the UI says exactly that.
export function AuthStatusMessage({ children }: { children: React.ReactNode }) {
  return (
    <p role="status" className="mt-4 rounded-md bg-muted px-3 py-2 text-muted-foreground text-sm">
      {children}
    </p>
  );
}

export const BACKEND_PENDING_MESSAGE =
  'This activates with the auth backend, which is being built right now. This is the real interface, ahead of launch.';

export function GoogleButton() {
  const [clicked, setClicked] = useState(false);
  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full"
        onClick={() => setClicked(true)}
      >
        <GoogleLogo />
        Continue with Google
      </Button>
      {clicked ? (
        <p role="status" className="mt-2 text-center text-muted-foreground text-xs">
          Google sign-in activates with the auth backend, which is being built right now.
        </p>
      ) : null}
    </div>
  );
}

export function AuthDivider() {
  return (
    <div className="relative my-5 flex items-center" aria-hidden>
      <div className="flex-1 border-t" />
      <span className="px-3 text-muted-foreground text-xs">or continue with email</span>
      <div className="flex-1 border-t" />
    </div>
  );
}

export function PasswordInput({
  id,
  autoComplete,
  invalid,
  ...props
}: {
  id: string;
  autoComplete: string;
  invalid?: boolean;
} & Omit<React.ComponentProps<typeof Input>, 'id' | 'type'>) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        aria-invalid={invalid}
        className="pr-9"
        {...props}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
      >
        {visible ? (
          <EyeOff className="size-4" aria-hidden />
        ) : (
          <Eye className="size-4" aria-hidden />
        )}
      </Button>
    </div>
  );
}
