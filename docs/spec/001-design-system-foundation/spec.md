# Spec 001 — Design-system foundation (`@katha/ui`)

**Status:** implemented · **Roadmap position:** prerequisite of step 0.4 (web shell), explicitly allowed early as a non-deployable package

## Context

Roadmap step 0.4 delivers the web shell (TanStack Start) with authentication screens. Building those screens without a design system would hard-code ad-hoc markup into the application — exactly the coupling the architecture forbids. `@katha/ui` is a non-deployable shared package, so it may be prepared before step 0.4 without violating the one-deployable-at-a-time rule.

## Goals

1. A source-owned (Just-in-Time) internal package of accessible UI primitives, generated from the official shadcn/ui registry on the **Base UI** primitive layer — no opaque component runtime.
2. Tailwind CSS v4 CSS-first theming with semantic light/dark tokens; no raw color values in component code.
3. A repeatable generation workflow: registry components are added with the shadcn CLI into `packages/ui`, never hand-copied and never generated into applications.
4. A structural boundary between CLI-generated primitives (`src/components/shadcn-ui/`) and handwritten shared compositions (`src/components/`), with composition through Base UI's `render` prop.
5. Chat-surface primitives (`message`, `message-scroller`, `marker`) available before the realtime UI is built.
6. Governance: the component lookup order (reuse → registry → custom) is enforceable documentation, not convention folklore.
7. Theme switching owned by the package: a stateless, SSR-safe core (`lib/theme.ts`) driving the `.dark` class — explicit choice persisted, system preference as first-visit default, a blocking init script against flash-of-wrong-theme, a hydration-safe `ThemeToggle` molecule, and circular-reveal switching via the View Transitions API where supported.

## Non-goals

- No `apps/web` scaffold — that remains step 0.4.
- No compiled `dist` artifact: the package is JIT; the consuming app's bundler compiles it (reversible decision D13).
- Not every registry component is vendored; components are added for the chat product surface as needed.
- No UI SDK adoption (evaluated separately — beta, same layer as Base UI, unsupported by the shadcn CLI; revisit at GA or if it becomes a CLI `--base` option).
- No Radix primitives. New projects default to Base UI; Radix-era patterns (`asChild`) are not used.
- No three-state theme mode (light/dark/system dropdown), no cross-tab theme sync — two-state toggle per owner direction; re-evaluate if ever requested.
- No direction-aware reveal variants in the first cut — uniform expand; polish after visual verification in the step 0.4 shell.
- No visual verification yet — impossible until the app shell exists; remains on step 0.4's checklist.

## Acceptance criteria

- [x] `pnpm install --frozen-lockfile` passes with catalog-exact pins and the 7-day release-age policy.
- [x] `pnpm ci:lint`, `pnpm boundaries`, `pnpm check-types`, `pnpm build`, `pnpm test` all green.
- [x] `shadcn add` writes into `src/components/shadcn-ui/` and cross-imports through `@katha/ui/components/shadcn-ui/...` (verified by CLI dry-run).
- [x] Tailwind compilation emits the utilities used by components, including custom tokens (`text-10`, `bg-presence-online`).
- [x] Base UI render composition proven by tests (`BrandLogo`, `Button`).
- [x] Theme tokens exist in light and dark modes; every `var(--*)` reference in `@theme` is defined in both.
- [x] Exactly one React copy in the workspace; React is a peer dependency of the package.
- [x] Lookup order and anti-dogma atomic-design constraint documented in `AGENTS.md` rule 8.
- [x] Every text/background token pair used by the registry components passes WCAG AA (4.5:1) in both modes — computed, not eyeballed; the single mathematically impossible pairing (dark-mode muted-on-muted) is documented as a deliberate trade-off in `globals.css`.
- [x] Theme core: stored choice wins over system; corrupted storage falls back; no throw on any SSR path; `setTheme`/`toggleTheme` apply + persist atomically — unit-tested.
- [x] Reveal: transition performs the switch with hypotenuse-correct `--theme-reveal-*` geometry; API-missing and reduced-motion paths switch instantly — unit-tested.
- [x] `ThemeToggle` renders identical markup across renders (statelessness proof) with an sr-only label; reveal origin uses the button rect center so keyboard activation is correct — unit-tested.
