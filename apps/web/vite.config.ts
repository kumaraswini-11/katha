import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  server: {
    port: 3000,
    proxy: {
      // Same-origin proxying keeps session cookies first-party
      // (httpOnly, SameSite=Lax) — the browser only ever talks to the web
      // origin. changeOrigin rewrites Host so the service builds URLs
      // against its own BETTER_AUTH_URL correctly.
      "/api/auth": {
        target: "http://localhost:8081",
        changeOrigin: true,
      },
    },
  },
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    // devtools must be the first plugin (official requirement)
    devtools(),
    tanstackStart({
      prerender: {
        // Marketing and auth screens are static content — generate their HTML
        // at build time for instant TTFB and reliable SEO/social crawling.
        // crawlLinks discovers every reachable static page automatically.
        // The future protected workspace is never prerendered: it is
        // per-user dynamic content behind authentication.
        enabled: true,
        crawlLinks: false, // autoStaticPathsDiscovery covers all routes; crawl is redundant until dynamic segments exist
        concurrency: 2,
        failOnError: true,
        // State-driven pages must not prerender: their content depends on
        // search params the prerenderer never sees, so the static HTML would
        // flash the WRONG state before hydrating the right one. They are
        // transitional utility screens — zero SEO value, honest rendering
        // beats fast wrong rendering.
        filter: (page) => !["/verify-email", "/reset-password"].includes(page.path),
      },
    }),
    // react's vite plugin must come after start's vite plugin
    viteReact(),
    tailwindcss(),
  ],
});
