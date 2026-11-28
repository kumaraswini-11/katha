import { EmptyState } from "@katha/ui/components/empty-state";
import { Button } from "@katha/ui/components/shadcn-ui/button";
import { Link } from "@tanstack/react-router";
import { FileQuestion, TriangleAlert } from "lucide-react";

// Router chrome — the app-wide boundary pages. Composed from @katha/ui
// primitives: the shell is the design system's first real consumer, so even
// the error paths exercise it (and stay honest — every control works).

export function AppNotFound() {
  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <EmptyState
        icon={FileQuestion}
        title="This page doesn't exist"
        description="The link may be broken, or the page may have moved. Head home and keep going."
        action={
          <Button nativeButton={false} render={<Link to="/" />}>
            Back to home
          </Button>
        }
        className="flex-1"
      />
    </main>
  );
}

export function AppError({ reset }: { error: unknown; reset: () => void }) {
  return (
    <main className="flex min-h-svh flex-col bg-background text-foreground">
      <EmptyState
        icon={TriangleAlert}
        title="Something went wrong"
        description="An unexpected error interrupted this page. Trying again usually resolves it — if it keeps happening, that's a bug we want to know about."
        action={
          <Button type="button" onClick={reset}>
            Try again
          </Button>
        }
        className="flex-1"
      />
    </main>
  );
}
