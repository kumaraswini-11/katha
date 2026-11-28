/// <reference types="vite/client" />

import { Toaster } from "@katha/ui/components/shadcn-ui/toast";
import { TooltipProvider } from "@katha/ui/components/shadcn-ui/tooltip";
import { SITE } from "@katha/ui/lib/site";
import { THEME_INIT_SCRIPT } from "@katha/ui/lib/theme";
import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Outlet, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE.title },
      { name: "description", content: SITE.description },
      { name: "keywords", content: SITE.keywords.join(", ") },
      { name: "theme-color", content: SITE.themeColor },
      // Open Graph — social platforms read these, not the plain title/description.
      // og:image/og:url are absolute per the protocol; they resolve once the
      // production domain serves the site (previews can't load them locally).
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: SITE.name },
      { property: "og:title", content: SITE.title },
      { property: "og:description", content: SITE.ogDescription },
      { property: "og:url", content: SITE.url },
      { property: "og:image", content: `${SITE.url}/og-image.png` },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: `${SITE.name} — ${SITE.tagline}` },
      // Twitter/X card — falls back to og:* per spec, but explicit tags keep
      // validators and devtools unambiguous.
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: SITE.twitterHandle },
      { name: "twitter:title", content: SITE.title },
      { name: "twitter:description", content: SITE.twitterDescription },
      { name: "twitter:image", content: `${SITE.url}/og-image.png` },
      { name: "twitter:url", content: SITE.url },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  return (
    <RootDocument>
      <Outlet />
    </RootDocument>
  );
}

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    // suppressHydrationWarning: the blocking theme script legitimately
    // mutates this element's class before hydration (dark/no-dark depends on
    // localStorage + OS preference, unknowable during SSR). This is the one
    // documented use of the escape hatch — the same pattern next-themes uses.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Theme init must run before the stylesheet applies — inline, synchronous, tiny. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <HeadContent />
      </head>
      <body>
        <div data-katha-root>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster />
        </div>
        {/* Devtools are development-only: import.meta.env.DEV is statically
            replaced at build time, so production bundles eliminate this
            branch and its imports entirely. */}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            plugins={[{ name: "TanStack Router", render: <TanStackRouterDevtoolsPanel /> }]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  );
}
