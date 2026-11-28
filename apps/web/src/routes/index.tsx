import { BrandLogo } from '@katha/ui/components/brand-logo';
import { ThemeToggle } from '@katha/ui/components/theme-toggle';
import { SITE } from '@katha/ui/lib/site';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Home,
});

function Home() {
  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="flex items-center justify-between border-border border-b px-6 py-3">
        <BrandLogo />
        <ThemeToggle />
      </header>
      <section className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-semibold text-2xl tracking-tight">{SITE.name}</h1>
        <p className="max-w-md text-muted-foreground text-sm">{SITE.tagline}</p>
        <p className="text-muted-foreground text-xs">
          Shell scaffold — workspace features arrive with the services behind them.
        </p>
      </section>
    </main>
  );
}
