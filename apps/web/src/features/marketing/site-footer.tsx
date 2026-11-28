import { SITE } from "@katha/ui/lib/site";
import { Link } from "@tanstack/react-router";

import { MARKETING_NAV } from "./site-header";

// Minimal single-row footer per the reference design — copyright left, links
// right. The reference's right-hand links are Privacy/Terms, but those pages
// don't exist yet and dead links are dishonest UI; until they do, the real
// section anchors take that slot (they navigate somewhere real).

export function SiteFooter() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          {SITE.name} © {new Date().getFullYear()}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
          {MARKETING_NAV.map((item) => (
            <Link
              key={item.hash}
              to="/"
              hash={item.hash}
              className="rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
