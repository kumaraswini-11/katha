# Spec 001 — Design system (`@katha/ui` + `apps/web` shell)

**Status:** in progress · **Roadmap position:** `@katha/ui` is a non-deployable prerequisite package; the `apps/web` shell is step 0.4 pulled forward in reduced scope by owner direction

## Context

The design system is one unit of work on one branch — owner direction. It spans the shared package (`@katha/ui`) and the minimal web shell that hosts and visually verifies it.

The blueprint's roadmap orders 0.2 auth-service → 0.3 api-gateway → 0.4 web shell, and its working rules state `apps/web` waits for step 0.4. Neither auth-service nor api-gateway exists yet. The owner has directed scaffolding `apps/web` **now, shell-only**: no auth screens, no backend wiring, no feature UI. This is defensible because:

1. A scaffold is not a feature deployable — nothing depends on unbuilt services.
2. It unblocks the design system's visual verification in a real browser shell.
3. The honest-UI rule is preserved: the shell renders only what works. Auth screens arrive only after auth-service exists.
4. The full step 0.4 acceptance test (signup → login → shell, e2e) remains pending on 0.2/0.3 and is NOT claimed by this unit.

## Goals

1. A source-owned (Just-in-Time) internal package of accessible UI primitives, generated from the official shadcn/ui registry on the **Base UI** primitive layer — no opaque component runtime.
2. Tailwind CSS v4 CSS-first theming with semantic light/dark tokens; no raw color values in component code.
3. A repeatable generation workflow: registry components are added with the shadcn CLI into `packages/ui`, never hand-copied and never generated into applications.
4. A structural boundary between CLI-generated primitives (`src/components/shadcn-ui/`) and handwritten shared compositions (`src/components/`), with composition through Base UI's `render` prop.
5. Chat-surface primitives (`message`, `message-scroller`, `marker`) available before the realtime UI is built.
6. Governance: the component lookup order (reuse → registry → custom) is enforceable documentation, not convention folklore.
7. Theme switching owned by the package: a stateless, SSR-safe core (`lib/theme.ts`) driving the `.dark` class — explicit choice persisted, system preference as first-visit default, a blocking init script against flash-of-wrong-theme, a hydration-safe `ThemeToggle` molecule, and circular-reveal switching via the View Transitions API where supported.
8. A minimal, correct TanStack Start shell at `apps/web` — hand-built per the official from-scratch documentation, not a CLI starter — consuming `@katha/ui` as a JIT workspace package with the theme init script inlined (no FOUC), `TooltipProvider` + `Toaster` mounted, one honest home route, router-wide not-found/error boundaries composed from `@katha/ui`, dev-only TanStack DevTools, and Turborepo boundary registration.
9. Brand fonts wired end-to-end: self-hosted Inter (UI text) + JetBrains Mono (code) per the decision record in `plan.md` — the app owns font assets, the package owns the token wiring.
10. Feature-slice organization in `apps/web`: domain code lives in `src/features/<domain>/` (auth, marketing) as vertical slices; `src/components/` is reserved for app-shell generic UI only (boundaries); routes are thin composition shells with zero UI logic — the structure the TanStack ecosystem converges on.
11. Auth screens as a presentational feature module (`features/auth/`): one form per file, a Controller-based field bridge with correct `aria-describedby` wiring, contracts-first Zod validation, honest backend-pending states through an injectable actions seam — zero auth logic, zero dead functionality.
12. Route-group architecture per official TanStack conventions: `_marketing`/`_auth`/`_protected` pathless layout routes (shared chrome + future guard logic), not merely organizational `()` groups. Marketing landing page as the shell's first real surface — composed in the app from design-system primitives, accessible (skip-link, semantic sections, keyboard-safe disclosure), responsive, honest (no fake backend-dependent controls).

## Non-goals

- No authentication screens or logic — requires auth-service (step 0.2). No API calls, server functions, or backend integration of any kind.
- No compiled `dist` artifact for `@katha/ui`: the package is JIT (reversible decision D13).
- Not every registry component is vendored; components are added for the chat product surface as needed.
- No UI SDK adoption (beta, same layer as Base UI, unsupported by the shadcn CLI; revisit at GA).
- No Radix primitives. Base UI `render` composition only; no `asChild`.
- No three-state theme mode, no cross-tab theme sync — two-state toggle per owner direction.
- No direction-aware reveal variants in the first cut — uniform expand; polish after visual verification.
- No e2e suite yet (Playwright arrives with the real step 0.4 acceptance work); no deployment configuration.
- No font subsetting beyond Latin or preload-strategy tuning before real measurements (checklist items 2/5 in `plan.md` stay deliberately minimal).

## Acceptance criteria

- [x] `pnpm install --frozen-lockfile` passes with catalog-exact pins and the 7-day release-age policy.
- [x] `pnpm ci:lint`, `pnpm boundaries`, `pnpm check-types`, `pnpm build`, `pnpm test` all green workspace-wide.
- [x] `shadcn add` writes into `src/components/shadcn-ui/` and cross-imports through `@katha/ui/components/shadcn-ui/...` (CLI dry-run verified).
- [x] Tailwind compilation emits the utilities used by components, including custom tokens (`text-10`, `bg-presence-online`).
- [x] Base UI render composition proven by tests (`BrandLogo`, `Button`).
- [x] Theme tokens exist in light and dark modes; every `var(--*)` reference in `@theme` is defined in both.
- [x] Exactly one React copy in the workspace; React is a peer dependency of the package.
- [x] Lookup order and anti-dogma atomic-design constraint documented in `AGENTS.md` rule 8.
- [x] Every text/background token pair used by the registry components passes WCAG AA (4.5:1) in both modes — computed, not eyeballed; the single mathematically impossible pairing (dark-mode muted-on-muted) documented as a deliberate trade-off in `globals.css`.
- [x] Theme core: stored choice wins over system; corrupted storage falls back; no throw on any SSR path; `setTheme`/`toggleTheme` apply + persist atomically — unit-tested.
- [x] Reveal: hypotenuse-correct `--theme-reveal-*` geometry; API-missing and reduced-motion paths switch instantly — unit-tested.
- [x] `ThemeToggle` renders identical markup across renders with an sr-only label; reveal origin uses the button rect center so keyboard activation is correct — unit-tested.
- [x] `pnpm dev` serves the home route; HTML shows the design system actually rendering (compiled Tailwind classes, theme toggle present).
- [x] `THEME_INIT_SCRIPT` inlined in the served `<head>` as a synchronous inline script — execution before first paint guaranteed by render-blocking head CSS + synchronous head script. React 19 head-hoisting makes strict byte ordering uncontrollable and unnecessary; reasoning in `apps/web/README.md`.
- [ ] Toggle click switches `.dark` and persists — pending owner verification in the browser preview (logic unit-tested in `@katha/ui`; wiring verified in served HTML).
- [x] `tsconfig` follows official TanStack Start guidance, divergences from repo presets documented in-file.
- [x] Unknown path renders the design-system not-found page (verified in HTML); error boundary renders with a working reset control.
- [x] DevTools mounts in dev only — production client bundle contains no devtools code (grep-verified).
- [x] `/favicon.svg` serves 200 and is referenced in the document head.
- [x] Concise README for every package and app per repo rule 5.
- [x] Marketing landing renders all sections with working anchor navigation, mobile nav, and honest CTAs; correct semantics verified (skip link, landmarks, labelled nav).
- [x] `_auth` layout exists with presentational sign-in/sign-up screens (honestly labeled, zero auth logic); `_protected` deliberately absent — a childless pathless layout collapses to a leaf route at `/` (framework-enforced), so protected structure arrives with its first real route.
- [x] Inter + JetBrains Mono self-hosted via Fontsource variable packages: served font files render in the shell, `--font-sans`/`--font-mono` tokens resolve to them, fallbacks carry `font-size-adjust`, OFL licenses ship with the assets.
- [x] Auth module decomposition verified: every file single-purpose, filename = export, no grab-bag files, zero dead exports (the speculative `routes.ts` constants were removed when their only consumers proved to be the deferred functionality layer).
- [x] Accessibility wiring verified in served HTML: `aria-describedby` swaps hint/error by field validity, `mode: "onTouched"` progressive validation, email mobile-keyboard attributes, `role="alert"`/`role="status"` live regions, Spinner pending states consistent across email and OAuth actions.
- [x] h-9 action-height consistency: `size="lg"` buttons and `AuthInput` share one height across every auth screen.
- [x] Hydration-clean theme bootstrap: `suppressHydrationWarning` on `<html>` — the documented escape-hatch use for script-driven class mutation.
