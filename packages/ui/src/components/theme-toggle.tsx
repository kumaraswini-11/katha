import { Button } from "@katha/ui/components/shadcn-ui/button";
import { toggleTheme } from "@katha/ui/lib/theme";
import { cn } from "@katha/ui/lib/utils";
import { Moon, Sun } from "lucide-react";

// Theme toggle — flips between light and dark and persists the explicit
// choice. The reveal emanates from the button's center: using the bounding
// rect rather than click coordinates keeps the origin correct for keyboard
// activation too (Enter/Space produce a click with clientX/Y of 0,0).
// The icon crossfade is pure CSS driven by the `.dark` class on <html>,
// so server and client render identical markup and there is no hydration
// mismatch — no client state is needed for rendering.

export function ThemeToggle({ className }: { className?: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("relative", className)}
      onClick={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
    >
      <Sun
        aria-hidden
        className="size-4 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90"
      />
      <Moon
        aria-hidden
        className="absolute size-4 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0"
      />
      <span className="sr-only">Toggle color theme</span>
    </Button>
  );
}
