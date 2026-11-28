import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@katha/ui/components/shadcn-ui/card";
import { Link } from "@tanstack/react-router";

// One card shell for every auth screen — sizing, spacing rhythm, and the
// muted footer strip stay consistent because they live in exactly one place.

export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <Card className="w-full max-w-sm [--card-spacing:--spacing(5)]">
      <CardHeader>
        <CardTitle className="text-xl">
          <h1 className="contents">{title}</h1>
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
      <CardFooter className="justify-center border-t bg-muted/40 py-4">
        <p className="text-sm text-muted-foreground">{footer}</p>
      </CardFooter>
    </Card>
  );
}

// Footer swap links ("New to Katha? Create an account") — the only consumer
// is AuthCard footers, so it lives here rather than in its own file.
export function AuthFooterLink({
  prompt,
  to,
  label,
}: {
  prompt: string;
  to: "/sign-in" | "/sign-up" | "/forgot-password" | "/reset-password" | "/verify-email";
  label: string;
}) {
  return (
    <>
      {prompt}{" "}
      <Link
        to={to}
        className="-my-2 inline-block rounded-sm py-2 font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        {label}
      </Link>
    </>
  );
}
