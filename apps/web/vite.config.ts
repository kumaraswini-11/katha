import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 3000,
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
      },
    }),
    // react's vite plugin must come after start's vite plugin
    viteReact(),
    tailwindcss(),
  ],
});
