# Plan 001 — Design-system foundation

## Research first (completed before implementation)

- shadcn CLI supports Base UI directly (`--base base`); Base UI has been the default for new projects since mid-2026.
- Base UI composition uses the `render` prop, not Radix's `asChild` — all examples and generated code must follow the Base UI handbook.
- Tailwind v4 is CSS-first: no `tailwind.config`, tokens in `@theme`, monorepo scanning via `@source`.
- Atomic-design R&D verdict: useful as a mental model, harmful as a rigid folder taxonomy. The durable split is by **origin** (CLI-generated vs handwritten), not by strict atom/molecule classification — some registry entries (`sidebar`, `command`) are composite.
- UI SDK (Vercel Labs, Nov 2026) evaluated and deferred: beta churn, same layer as Base UI, unsupported by the shadcn CLI.
- Theme R&D: shadcn ships no theme runtime — its dark-mode guidance is a three-line recipe delegating to `next-themes` (Next-flavored) or hand-rolled toggling; the registry contains no theme provider or toggle. The class-based `.dark` token architecture is the actual built-in support, and we use it.
- `color-scheme` verified against MDN/Chrome guidance: the "always `light dark`" rule applies to system-driven theming; for class-based toggling the correct pairing is `light` in `:root` / `dark` in `.dark` — otherwise manual override users get OS-colored scrollbars on the wrong theme.
- View Transitions API research: Baseline since 2025-10-14 (Firefox 144 closed the gap; ~93% global). Key performance finding — per-property color transitions repaint the viewport every frame, while a view transition repaints once and animates two compositor snapshots. React-state theming hits the `flushSync` footgun inside transition callbacks; a stateless direct-DOM core avoids it entirely. Keyboard activation yields `clientX/Y = 0,0`, so the reveal origin must be the control's bounding-rect center, not click coordinates.

## Implementation steps

1. Pin release-age-compliant dependency versions exactly in the pnpm catalog (`@base-ui/react`, `cn`, `class-variance-authority`, `tailwindcss`, `tw-animate-css`, `shadcn`, React 19 as peer).
2. Scaffold `packages/ui` as a JIT source package: explicit subpath exports, no build step, TypeScript 7 strict, `paths` mapping so the CLI can resolve aliases.
3. Theme foundation in `src/styles/globals.css`: semantic tokens in `@theme inline`, light/dark `:root`/`.dark` definitions, portal isolation via `data-katha-root`.
4. Enable Biome Tailwind v4 parsing (`css.parser.tailwindDirectives`, `tailwind.stylesheet`).
5. Initial primitive slice: `button`. Then the product-surface batch once ownership was confirmed: form, overlay, navigation, and chat primitives plus the `use-mobile` hook.
6. Generation hygiene per batch: convert caret ranges to exact catalog pins, enforce release age (e.g. `react-resizable-panels` pinned to 4.24.1 because newer releases were inside the 7-day window), normalize through Biome, fix genuine lint issues in file.
7. Layer structure: `src/components/shadcn-ui/` for generated primitives, `src/components/` for handwritten compositions (molecules) — nested, not sibling, so everything component-like shares one root.
8. Governance: lookup order in `AGENTS.md` rule 8 + package README; scoped Biome overrides for generated files limited to rules conflicting with intentional upstream architecture.
9. WCAG contrast correction: computed oklch→sRGB ratios for every text/background pair in both modes; deepened foreground tokens and slightly lifted light surfaces (hue/chroma untouched) until AA passed everywhere mathematically possible.
10. Theme system: `lib/theme.ts` stateless core (resolution, mutation, persistence, init script), `ThemeToggle` molecule with CSS-only icon crossfade (no client state → no hydration mismatch), circular reveal through `startViewTransition` with reduced-motion/API-missing/no-origin fallbacks to instant switching.
11. Verification per acceptance criteria in `spec.md`.

## Key decisions

| Decision                                     | Rationale                                                                                                                                             |
| :------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------- |
| JIT source package (D13)                     | shadcn components are source-owned; the app bundler must scan original source for Tailwind                                                            |
| `components/shadcn-ui/` nested               | taxonomic consistency — primitives _are_ components; one import root for consumers                                                                    |
| Scoped Biome overrides for generated code    | regeneration churn otherwise; handwritten compositions get no exemptions                                                                              |
| Exact pins over CLI-suggested carets         | catalog policy is non-negotiable                                                                                                                      |
| `shadcn/tailwind.css` retained, not ejected  | pinned dependency keeps first diff smaller; ejection is a separate decision                                                                           |
| Owned ~90-line theme core, not `next-themes` | stateless synchronous DOM mutation is the ideal shape for view transitions (no `flushSync`); `next-themes` is Next-flavored and we are TanStack-bound |
| View Transitions circular reveal             | cheapest correct full-viewport theme switch (compositor-only) and Baseline-supported; strict progressive enhancement                                  |
| Reveal origin = button rect center           | correct for keyboard activation; click coordinates are `0,0` for keyboard users                                                                       |
| Brand fonts: Inter + JetBrains Mono          | best-evidenced chat pairing — see the deferred section below                                                                                          |

## Brand fonts — Inter + JetBrains Mono (activated in this unit)

The consuming app owns font asset bundling (the package stays asset-free);
the package owns the token wiring. Activated now that the shell exists.

**Verdict:** Inter for UI text, JetBrains Mono for code. Both SIL OFL (free for
enterprise use, self-hostable), both variable fonts — one file covers every weight.

**Why Inter:** industry de-facto UI typeface, engineered for small-size
legibility — exactly the `--text-10/11/13` range where chat timestamps,
presence labels, and metadata live; explicit `l`/`I`/`1` disambiguation for
usernames and IDs; optical-size axis in v4; a decade of production hardening.
**Why JetBrains Mono:** developer-proven monospace for inline code, code
blocks, and the code-mode composer.

**Alternatives rejected:** Geist + Geist Mono (younger, no `opsz` axis,
advantage is aesthetic not functional — revisit if the brand ever wants a more
technical voice); system-only stack (no cross-platform identity — it stays as
the fallback); accessibility display faces as default (a user-level font
preference can come later instead).

**Implementation checklist:**

1. Self-host via Fontsource variable packages (`@fontsource-variable/inter`,
   `@fontsource-variable/jetbrains-mono`) pinned in the catalog — no font CDN
   (enterprise privacy, offline, GDPR).
2. Latin subset first; expand with i18n. `font-display: swap`;
   `font-size-adjust` on fallbacks to minimize swap shift.
3. Wire into `--font-sans` / `--font-mono` in `globals.css` — tokens already exist.
4. Ship the OFL license files with the assets (license requirement).
5. Decide heading-font aliasing and preload strategy with real measurements.

## Web shell — research findings driving implementation

- Official build-from-scratch guide: vite plugin order `tanstackStart()` then `viteReact()`; `resolve.tsconfigPaths: true` (native in current Vite); scripts `vite dev` / `vite build`; `src/router.tsx` exporting `getRouter`; `src/routes/__root.tsx` owning the document shell with `HeadContent`/`Scripts`; `routeTree.gen.ts` generated on first run.
- Official TW4 integration: `@tailwindcss/vite` plugin; CSS enters through the root route `head()` links as a `?url` import. Monorepo pattern: the app owns a thin stylesheet importing the package CSS; `@source` directives in `packages/ui/src/styles/globals.css` are relative to that file, so package scanning stays correct regardless of importer.
- Official not-found guidance: `notFound()` + `notFoundComponent` (`NotFoundRoute` deprecated); the router handles unmatched paths automatically; missing resources throw from loaders, not components; the framework fallback is "purposefully undesirable" so a router-wide `defaultNotFoundComponent` is required.
- Official error guidance: `defaultErrorComponent` with the documented `reset` contract; errors must not be silently swallowed.
- Official DevTools guidance: `devtools()` must be FIRST in the vite plugin array; React panel mounted in the root; gated to development so production bundles carry nothing. Packages are pre-1.0 / actively developed — accepted as dev-only dependencies for exactly that reason.
- Version pinning under the 7-day rule (at scaffold time, 2026-11-28): `@tanstack/react-start@1.169.7` (Nov 19), `@tanstack/react-router@1.170.46` (Oct 22), `vite@8.3.8` (Nov 11 — **8.4.0 rejected**, 2 days old), `@vitejs/plugin-react@6.3.0` (Nov 9), `@tailwindcss/vite@4.3.5`.

## Web shell — implementation steps (completed)

1. Catalog pins exact; `apps/web` tagged `app` in turbo.json (may consume packages, never services); workspace deps on `@katha/ui` + `@katha/tsconfig`.
2. `tsconfig.json` extends `@katha/tsconfig/react.json` with one documented divergence: `verbatimModuleSyntax: false` — the official guide warns it leaks server modules into client bundles. `@/*` alias per frontend rule.
3. Shell files per the official guide: `src/router.tsx`, `src/routes/__root.tsx`, `src/routes/index.tsx`, thin `src/styles.css`, favicon in `public/`.
4. Root document: inline `THEME_INIT_SCRIPT` in `<head>`; `data-katha-root` wrapper; `TooltipProvider` + `Toaster` per the package README contract.
5. Router-level hardening: `defaultNotFoundComponent` + `defaultErrorComponent` composed from `@katha/ui` `EmptyState`/`Button` (first real consumers of the Base UI `render={<Link/>}` composition pattern); `defaultPreload: 'intent'`; DevTools statically gated behind `import.meta.env.DEV`.
6. `apps/web/README.md`; verification per spec acceptance criteria including dev-server HTML inspection and production-bundle devtools grep.

## Web shell — key decisions

| Decision                                                         | Rationale                                                                                                                                                                                      |
| :--------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hand-built minimal scaffold, not the TanStack/shadcn CLI starter | starters ship demo content, opinionated add-ons, and floating versions — violating the honest-UI rule and the catalog policy; the official from-scratch guide is the correct minimal reference |
| `verbatimModuleSyntax: false` in this app only                   | explicit official warning: server-bundle leakage; documented divergence from the repo preset                                                                                                   |
| Native `resolve.tsconfigPaths` over the plugin                   | one less dependency; current Vite supports it per the official guide                                                                                                                           |
| Dev-only dependency status for pre-1.0 DevTools                  | the official docs warn of breaking changes; nothing production-facing may depend on them                                                                                                       |
| Direct-use-direct-dependency discipline                          | `lucide-react` imported by app code is declared in the app's own package.json — pnpm strict isolation makes anything else a runtime 500                                                        |

## Auth feature module + feature slices — key decisions

| Decision                                                           | Rationale                                                                                                                                                              |
| :----------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Feature-slice organization (`features/auth`, `features/marketing`) | TanStack ecosystem consensus (saas-js, Start UI, TanStack's own route-modules example): domain code in vertical slices, `components/` for generic UI only, routes thin |
| Feature folder, not workspace package                              | one consuming app today; a package boundary is premature until a second consumer exists — promotion is a move, not a rewrite                                           |
| One form per file                                                  | screens change independently (sign-up gains workspace fields, sign-in gains passkeys); co-located screens make diffs collide                                           |
| Controller-based `AuthFormField` bridge                            | official RHF pattern for controlled libraries; the only shape that carries correct `aria-describedby` state                                                            |
| `"email" as FieldPath<T>` cast in `EmailField`                     | genuine TypeScript limitation — TS cannot reduce RHF's recursive `Path<T>` for an unresolved generic; documented in-file as the community workaround, not a type dodge |
| Injectable `AuthActions` seam, honest stub implementation          | AGENTS.md DIP rule — forms depend on an abstraction; auth-service integration becomes implementing one object; seam covers exactly what current UI renders, no wider   |
| Speculative `lib/routes.ts` deleted                                | zero consumers — type-safe `Link to=` already does its job; constants return with the redirect flow that needs them                                                    |
| `suppressHydrationWarning` on `<html>`                             | the theme init script legitimately mutates the class pre-hydration; the one documented use of the escape hatch                                                         |
