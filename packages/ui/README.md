# `@katha/ui`

Source-owned, accessible UI primitives for Katha web applications. Components are generated from the shadcn/ui Base UI registry and then treated as Katha-owned source: they must pass the same Biome, TypeScript, testing, and architectural checks as handwritten code.

## Exports

```ts
import { Button } from '@katha/ui/components/shadcn-ui/button';
import { cn } from '@katha/ui/lib/utils';
```

```css
@import "@katha/ui/styles/globals.css";
```

This package is a Just-in-Time internal package. It intentionally has no compile step; the consuming web application's bundler compiles the TypeScript and CSS source. React and React DOM are peer dependencies so the application owns the single React instance.

## Component layers

Components are organized by origin and composition level, not by a strict atomic-design taxonomy:

```text
src/
├── components/
│   ├── shadcn-ui/        # CLI-generated registry primitives (atoms: button, input, label, ...)
│   └── ...               # Handwritten shared compositions (molecules+: form fields, toolbars, ...)
├── hooks/                # Reusable React hooks
├── lib/                  # Utilities such as cn re-exports
└── styles/               # Tailwind v4 theme tokens and global CSS
```

- `components/shadcn-ui/` files are generated and managed through the shadcn CLI. Treat them as the indivisible primitive layer; customize them in place, but never hand-copy a registry component here.
- Compositions live directly in `components/` as flat files, or in a domain subfolder (for example `components/forms/`) once a group emerges. They are built from `shadcn-ui/` primitives. When a UI element is reused in more than one place, it belongs here — not in an application, and not as a forked primitive.
- Do not force components into rigid atom/molecule/organism folders. Composition level is a mental model; the `shadcn-ui/` boundary is the only structural one.

## Component lookup order

When a UI element is needed:

1. Use what already exists in this package — check `src/components/shadcn-ui/` and `src/components/` first.
2. If nothing fits, check the official shadcn/ui registry for a component that suits the requirement and add it with the CLI (below). Never hand-copy a component that exists in the registry.
3. Build custom only when neither covers the need. Custom components live in `src/components/`, compose `src/components/shadcn-ui/` primitives, and use the shared `cn` utility.

## Styling and accessibility

- Tailwind CSS v4 theme tokens live in `src/styles/globals.css`.
- Theme values use semantic CSS variables with light and `.dark` overrides.
- `shadcn/tailwind.css` remains a catalog-pinned dependency for shared Tailwind variants and utilities. Ejecting it is a separate architectural decision.
- Put `data-katha-root` on the application root element. It applies `isolation: isolate` so Base UI portals layer predictably.
- Compose elements through Base UI's `render` prop. Do not use Radix-only `asChild` examples.
- Preserve keyboard behavior, focus-visible styles, accessible names, and semantic HTML when editing generated components.
- The consuming application must wrap its root with `TooltipProvider` (from `components/shadcn-ui/tooltip`) and mount the `Toaster` viewport (from `components/shadcn-ui/toast`) for tooltips and toast notifications to render.

## Theming

- Light/dark theming is class-based: the `.dark` class on `<html>` activates the dark token set (`@custom-variant dark` in `globals.css`). `color-scheme` follows the class so scrollbars and native controls match the active theme.
- `lib/theme.ts` is the SSR-safe core: `resolveInitialTheme` (stored choice wins, otherwise system), `setTheme`/`toggleTheme` (apply + persist to `localStorage`), and `THEME_INIT_SCRIPT`.
- The consuming app **must inline `THEME_INIT_SCRIPT` in `<head>` before first paint** — otherwise users see a flash of the wrong theme (FOUC). In TanStack Start this goes in the root document shell as a raw `<script>` tag.
- `components/theme-toggle` is the ready-made toggle button. Its icon crossfade is pure CSS driven by the `.dark` class, so it carries no client state and cannot hydration-mismatch. When the browser supports the View Transitions API, the switch renders as a circular reveal emanating from the button — the browser animates two compositor snapshots in a single repaint; `prefers-reduced-motion` users and unsupported browsers get an instant switch instead. The reveal geometry is driven by the `--theme-reveal-*` custom properties and the keyframes in `globals.css`.

## Adding components

Generate components into this package, never directly into an application:

```bash
pnpm dlx shadcn@4.23.0 add <component> -c packages/ui --yes
pnpm lint:fix
pnpm --filter @katha/ui check-types
pnpm --filter @katha/ui test
```

After generation, inspect the diff before accepting it:

1. Imports must use `@katha/ui/...` or the catalog-pinned `cn` package, never the `@workspace` placeholder.
2. New external dependencies must be pinned exactly in the root pnpm catalog and consumed with `catalog:`; reject the caret ranges the CLI suggests, and never accept a release younger than the workspace's 7-day release-age policy.
3. Generated formatting must be normalized by Biome (`pnpm lint:fix`, plus `--unsafe` for Tailwind class sorting when needed).
4. Add only components required by the current product surface; do not vendor the entire registry preemptively.

`biome.json` disables a small set of rules for `src/components/shadcn-ui/**` only (`useSemanticElements`, `noLabelWithoutControl`, `useKeyWithClickEvents`, `noDocumentCookie`) because they conflict with intentional upstream registry architecture — explicit ARIA roles, primitive label wrappers, mouse-only click-to-focus enhancement, and SSR sidebar-state persistence. Everything else stays fully strict, and handwritten code in `src/components/` gets no exemptions.

## Ownership boundaries

`@katha/ui` contains generic presentational primitives (`src/components/shadcn-ui/`), shared composed components (`src/components/`), hooks, utilities, and design tokens only. Application routes, feature state, authentication logic, API clients, and backend contracts do not belong here.

## Commands

```bash
pnpm --filter @katha/ui check-types
pnpm --filter @katha/ui test
```
