import { Button } from "@katha/ui/components/shadcn-ui/button";
import { cn } from "@katha/ui/lib/utils";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

// Sticky mobile-only CTA — desktop has persistent header CTAs already.
// Hides itself when the final CTA section scrolls into view, so the same
// action never appears twice on screen.
export function MobileCta() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const target = document.getElementById("get-started");
    if (!target) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setHidden(entries[0]?.isIntersecting ?? false),
      { threshold: 0.15 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      aria-hidden={hidden}
      className={cn(
        "sticky bottom-0 z-40 border-t bg-background/95 p-3 backdrop-blur transition-[transform,opacity] duration-300 md:hidden",
        hidden && "pointer-events-none translate-y-full opacity-0",
      )}
    >
      <Button
        nativeButton={false}
        className="w-full"
        size="lg"
        tabIndex={hidden ? -1 : undefined}
        render={<Link to="/sign-up" />}
      >
        Create free workspace
      </Button>
    </div>
  );
}
