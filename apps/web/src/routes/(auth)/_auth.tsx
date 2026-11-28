import { BrandLogo } from '@katha/ui/components/brand-logo';
import { ThemeToggle } from '@katha/ui/components/theme-toggle';
import { createFileRoute, Outlet } from '@tanstack/react-router';

// Auth layout shell — structure only. Sign-in/sign-up routes land here with
// the auth-service increment (step 0.2+); until then this layout has no
// children and matches nothing.

export const Route = createFileRoute('/(auth)/_auth')({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/40 px-4">
      <div className="fixed top-4 right-4">
        <ThemeToggle />
      </div>
      <div className="mb-8">
        <BrandLogo />
      </div>
      <Outlet />
    </div>
  );
}
