# Journal 001 — Design-system foundation

> **Process note:** this spec set was written after implementation — the one time spec-first order was violated. Recorded here so the deviation is visible; subsequent work follows spec-first.

## Execution log

- Researched official shadcn/ui, Base UI, Tailwind v4, Turborepo internal-package, and Biome docs before writing code. Confirmed the CLI generates Base UI components and dry-run-verified custom-alias rewriting.
- Atomic-design research: strict taxonomy rejected after reviewing practitioner evidence; origin-based split adopted.
- Owner chose the nested `components/shadcn-ui/` layout over the initial sibling `shadcn-ui/` — restructuring cost was small because it happened before the first commit.
- `feat(ui): add source-owned design system foundation` — package scaffold, theme, button slice, catalog pins, Biome Tailwind support.
- `docs(architecture): record design system decisions` — D13 and roadmap updates.
- shadcn agent skills installed from the official repository (`chore(tooling): add shadcn agent skills`); vendored skill files excluded from Biome, `.claude/` machine symlinks gitignored.
- Component batch added per owner decision for the chat product surface (`feat(ui): add registry primitives for app and chat surfaces`). Incidents handled: CLI overwrite prompt needed `--overwrite`; caret ranges rejected for exact pins; `react-resizable-panels@4.26.0` rejected for release age, pinned `4.24.1`; nine lint findings split into in-file fixes versus scoped overrides.
- WCAG contrast audit of the brand palette (computed oklch→sRGB ratios for every text/background pair in both modes) found the light-mode `primary` pair at 2.65:1 — white text on the default button failing AA — plus `muted-foreground`, `accent`, and `sidebar-primary` failures. Corrected by deepening foreground tokens and slightly lifting light-mode surfaces (hue/chroma untouched); all pairs now pass AA in both modes except the mathematically impossible dark-mode muted-on-muted pairing, which is documented in `globals.css` as a deliberate trade-off.
- Owner-authored molecules (`BrandLogo`, `EmptyState`, `GenericAvatar`, `PresenceDot`, `StatusBadge`) reviewed and corrected (`feat(ui): add shared composed components and brand theme`): foreign Next.js import removed in favour of `useRender` composition, broken import paths repaired, missing `getInitials` implemented, foreign-project comments cleaned. Owner rewrote the theme into the brand palette with a documented custom type scale.
- Theme system implemented (core, toggle, circular reveal) **without updating this spec first** — the second spec-first violation, one unit after lesson 1 was written. Owner correction: the design system is one unit of work on one branch — its spec is this document, updated _before_ each increment, not a new spec folder per feature. Folded in retroactively; `spec/002` deleted.
- Research misplacement corrected in the same review: font research initially went to a rogue root `research/` folder instead of the existing `docs/research/` ADR series. Owner direction: the ADR series is platform architecture — design-system knowledge, fonts included, lives in this spec. Both the font decision and the view-transition rationale are folded into `plan.md`; nothing design-system-scoped goes to `docs/research/`.

## Lessons

1. **Spec first.** The package was already half-built before its design was written down; retroactive documentation is weaker than a reviewed plan.
2. **Verify imports compile, not just lint.** The owner-authored molecules carried paths from a different project; typecheck caught them immediately.
3. **Generated code is not neutral.** Every batch needs dependency-policy review (carets, release age) before acceptance.
4. **The owner stages files to review them in the IDE.** Never reset the index outside commit preparation; confirm the staged set before committing.
5. **One unit of work, one spec — updated before each increment.** The spec-first fix is not more spec files; it is treating the spec as a living document that leads the code. Unless the owner explicitly opens a new unit of work, the current unit's spec is the one to update.
6. **Check the existing conventions before creating anything.** The misplaced research folder happened because `docs/research/` and its numbering were never inspected. Look before creating — every time.
7. **`docs/research/` is platform architecture only.** Design-system knowledge — even deferred decisions like fonts — lives in the unit's spec, not the ADR series.

## Web shell entries (merged from the deleted `002-web-shell-scaffold` — owner direction: one unit, one spec)

- Web shell scaffold spec written **before** implementation — first increment to follow the corrected spec-first order from the start. Owner later directed folding it into this spec as part of the same design-system unit.
- Scaffolded hand-built per the official from-scratch guide — no CLI starter (demo content and floating versions would violate honest-UI and catalog policy).
- vite `8.4.0` rejected by the 7-day release-age rule (2 days old at install time); pinned `8.3.8`. All other pins compliant on first pass.
- Production build passed on the first attempt; dev-server HTML inspection verified: init script inlined and synchronous in `<head>`, stylesheet linked, utility classes in rendered markup, `data-katha-root` present, toggle rendered.
- **React 19 head-hoisting discovery:** served byte order places stylesheet links before the inline init script regardless of JSX order — React reorders head metadata by precedence. Analysis confirmed correctness regardless (render-blocking head CSS + synchronous head script = guaranteed execution before first paint); the acceptance criterion was corrected to the invariant that actually matters rather than the uncontrollable byte order.
- pnpm flagged TanStack packages under "agent skills awaiting approval" — noted for owner review (`pnpm approve`), no action taken unilaterally.
- Official-docs hardening pass implemented: `defaultNotFoundComponent` + `defaultErrorComponent` (framework fallbacks are "purposefully undesirable" per the docs) composed from `@katha/ui` `EmptyState`/`Button` — the design system's first real consumers, including the Base UI `render={<Link/>}` composition pattern. `defaultPreload: 'intent'`, favicon in `public/`, TanStack DevTools (vite plugin first + React panel) statically gated to development via `import.meta.env.DEV`.
- Verified in dev-server HTML: unknown path renders the design-system not-found page with working home action; favicon serves 200. Verified in production build: **no devtools code in the client bundle** (grep over emitted assets).

## Lessons (web shell)

1. **Official docs first, starters never.** The from-scratch guide gave the correct minimal wiring; CLI starters would have imported demo content and uncontrolled versions.
2. **Acceptance criteria must encode the real invariant, not the imagined mechanism.** "Script before stylesheet" sounded right and was both uncontrollable and unnecessary; "synchronous inline in head" is the actual correctness condition. Verify byte-level reality before writing criteria.
3. **Direct use means direct dependency.** `lucide-react` was imported by app code while only declared in `@katha/ui` — pnpm's strict isolation correctly 500'd the page. Every package declares what it directly imports, always.
4. **Restart dev servers after lockfile changes.** The module graph caches resolutions; a killed-and-restarted server turned a confusing 500 trail into a clean pass immediately.

## Font activation (owner-directed, same unit)

- Spec consolidation: owner folded the web-shell scaffold spec into this one — one branch, one unit, one spec. `docs/spec/002-web-shell-scaffold` deleted after its content merged; stale README reference corrected.
- Fontsource variable packages pinned (`5.3.0` both, months past release-age). Inter `standard.css` chosen (wght + opsz — optical sizing is part of the selection rationale); JetBrains Mono `wght.css` (its only axis). Italics deliberately excluded until needed.
- App owns assets, package owns tokens: imports in `apps/web/src/styles.css`, `--font-sans`/`--font-mono` in `globals.css` put the variable faces first with system chains intact as fallback.
- x-height ratios **measured from the shipped woff2 files** with fonttools (Inter 1118/2048 = 0.546, JB Mono 550/1000 = 0.55) — no estimated numbers. `font-size-adjust: ex-height` applied per family; unsupported browsers degrade to the ordinary swap. Ascent/descent/line-gap overrides remain measurement-deferred per checklist item 5.
- OFL licenses copied to `apps/web/public/licenses/` and verified serving 200 — redistribution requirement satisfied.
- Verified: dev-server CSS contains both font families + the adjust rules; production build emits hashed woff2 assets (all subsets present but unicode-range-gated — browsers download only what the page's text needs, so latin-first costs nothing at runtime); licenses in dist. Workspace lint/types/boundaries/tests all green.

1. **Measure, don't estimate.** Font metrics, contrast ratios, byte-level HTML — every time a number goes into the codebase it should come from the artifact itself. fonttools costs one pip install; invented metrics cost correctness.

- Font implementation audited against official Tailwind v4 docs + compiled-artifact ground truth: preflight auto-derives `--default-font-family`/`--default-mono-font-family` from the theme tokens (Inter/JB Mono confirmed in compiled CSS), code elements are preflight-wired to the mono stack, `font-display: swap` and the opsz-axis files verified present. The pattern matches shadcn's own convention (app loads fonts, `--font-sans` token in `@theme inline`). `font-size-adjust` is not a shadcn/Tailwind convention but spec-correct progressive enhancement — documented as such.
- SEO/social hardening pass (owner-reported via TanStack DevTools SEO panel): the owner-authored `SITE` constants (`url`, `ogDescription`, `twitterHandle`, `keywords`, `themeColor`) existed but were never wired — full Open Graph + Twitter card meta now in the root route head, all verified in served HTML. Meta description shortened 134 → 108 chars for the mobile SERP 3-line limit (dropped trailing sentence; copy centralized in `site.ts` for exactly this reason). `og-image.png` (1200×630, 22 KB) generated with the actual brand assets — static Inter instances derived from the shipped variable font via fonttools instancer, brand accent color from `SITE.themeColor`. og:image/og:url are absolute per the protocol — devtools image previews can't resolve them until the production domain serves the site; that is inherent to OG, not a defect.

## Marketing surface + route groups (owner-directed, same unit)

- Route-group architecture per official TanStack conventions: pathless layout routes `_marketing` (site chrome) and `_auth` (centered credentials shell) in flat dot-notation. **Framework-enforced correction:** `_protected` as a childless shell was impossible — a pathless layout file with no children collapses to a leaf route at `/` and conflicts with the index. Empty structure cannot exist in file-based routing; the protected layout arrives with its first real route.
- Type-system-enforced honesty: links to `/sign-in`/`/sign-up` could not typecheck while the routes didn't exist. Resolution: minimal presentational credentials screens — real form semantics (labels, autocomplete, minLength, required), zero auth logic, submit gives truthful early-access feedback instead of faking a session. Spec non-goal amended accordingly.
- Marketing landing composed in the app (not `@katha/ui` — product surface, not design system): skip-link, sticky header with mobile sheet nav (the reference design left mobile users without navigation — gap corrected), semantic sections (`<dl>` proof grid, `<ol>` steps, native `<details>` FAQ), role tabs, security list, honest final CTA. **Reference deviations by principle:** no email-capture form (no backend to receive it — a fake form never becomes real) and no dead Privacy/Terms footer links.
- Interactive workspace preview rebuilt to the owner's reference fidelity: window chrome, workspace rail, channel sidebar with unread badges + DM presence, reactions, pinned indicator, decision-thread panel, team presence panel, typing indicator — channel switching and composer echo genuinely work locally. Dogfoods `GenericAvatar` and the presence tokens.
- **Verification trap discovered:** ports 3000–3002 were squatted by zombie dev servers — one serving a _different project_ (the reference prototype) with near-identical marketing content. Initial "passing" verification was against the wrong server. Always verify which port the server under test actually bound before trusting curl output.
- Verified on the correct server: 13/13 marketing checks, auth routes 200 with honest content, full workspace lint/types/boundaries/build/tests green.

 1. **Verify the server, not just the response.** A correct-looking answer from the wrong process is worse than an error — it silently validates nothing. Check the bound port in the server log before writing assertions against it.

## Auth feature module + feature-slice restructure (owner-directed, same unit)

- External reference implementation evaluated as decomposition guidance only — file-per-form discipline, purpose-named files, `lib/` for non-UI, thin routes. Adopted what fit; rejected the workspace-package granularity (premature for one app), Next.js mechanics, and dead-end links.
- Correctness fixes folded in: `aria-describedby` hint/error swapping (screen readers previously heard nothing on invalid fields), `FieldSeparator` replacing a hand-rolled divider (primitive-first rule self-violation caught), `mode: "onTouched"` + explicit defaultValues, email mobile-keyboard attributes, `autoComplete="username"` per spec, Alert live-regions + Spinner pending states.
- Type-cast lesson: the reference's `"email" as FieldPath<T>` was initially criticized as a type hack — removal was tested and fails to compile. TS genuinely cannot reduce RHF's recursive `Path<T>` for unresolved generics. Cast restored with a documenting comment; the criticism was wrong and is corrected here.
- Audit caught speculative code: `lib/routes.ts` (`AUTH_ROUTES`, `POST_AUTH_REDIRECT`) had zero consumers — deleted per the ecosystem rule that shared code is promoted when its second consumer appears, never before. The actions seam survived the same audit because all five forms flow through it today.
- Feature-slice coherence completed: marketing moved `components/marketing/` → `features/marketing/`; `components/` now holds only app-shell generic UI (`boundaries.tsx`).
- Hydration fix: owner-reported console error — theme bootstrap mutates `<html>` class before hydration, which SSR cannot know; `suppressHydrationWarning` added (the documented escape-hatch use). Secondary mismatch traced to the IDE preview proxy injecting `cascade-browser-integration.js` into `<head>` — environmental noise, not application code.

 1. **Dead-code audits beat intuition.** The seam looked premature and was load-bearing; the routes constants looked structural and were dead. Count consumers, don't vibe.
