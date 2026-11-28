// Theme core — framework-agnostic light/dark theming for the class-based
// `.dark` strategy declared in globals.css (`@custom-variant dark`).
// Every browser access is guarded so this module is safe to import during SSR.
//
// Why we own this instead of using "shadcn's built-in theme support":
// there is no such thing. shadcn ships the token architecture only — the
// `:root`/`.dark` CSS variables and the `@custom-variant dark` wiring, which
// this module drives. Its dark-mode guidance is a three-line recipe that
// delegates the runtime to `next-themes` (a third-party package shaped around
// Next.js; we are TanStack Start-bound) or to hand-rolled toggling. There is
// no theme provider or toggle in the shadcn registry.
//
// Owning the core is also the technically superior shape for us:
//  1. Stateless direct-DOM mutation is synchronous, which makes it the ideal
//     primitive for the View Transitions API — React-state theme providers
//     (context, next-themes) batch updates and must force flushSync inside
//     the transition callback, a pattern React's own docs warn against.
//  2. The requirement is a two-state toggle; next-themes' extras (first-class
//     'system' state, cross-tab sync) were deliberately declined — re-evaluate
//     only if a three-state dropdown is ever requested.
//  3. Zero dependencies for ~90 lines of logic we fully control and test.
//
// Full rationale: docs/spec/001-design-system-foundation/plan.md.

export type Theme = "light" | "dark";

export interface ThemeRevealOrigin {
  /** Viewport coordinates the circular reveal emanates from. */
  x: number;
  y: number;
}

export const THEME_STORAGE_KEY = "katha-theme";

export function getSystemTheme(): Theme {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function getStoredTheme(): Theme | null {
  try {
    if (typeof window === "undefined") return null;
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    // Storage blocked (private mode, enterprise policy) — fall back silently.
    return null;
  }
}

/** Explicit choice wins; first visits follow the operating system. */
export function resolveInitialTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

export function getActiveTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", theme === "dark");
}

export function setTheme(theme: Theme): void {
  applyTheme(theme);
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked — the theme still applies for the session.
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canReveal(): boolean {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !prefersReducedMotion()
  );
}

/** Smallest radius from `origin` that covers the entire viewport. */
function coveringRadius({ x, y }: ThemeRevealOrigin): number {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
}

/**
 * Flips the active theme, persists the choice, and returns the new value.
 *
 * When `origin` is given and the browser supports the View Transitions API
 * (and the user has not requested reduced motion), the switch is rendered as
 * a circular reveal emanating from that point — the browser snapshots both
 * states and animates two static images on the compositor, which is both the
 * cinematic and the cheapest way to repaint a full theme switch. The class
 * mutation is synchronous and stateless, so no React flushing is involved.
 *
 * Otherwise the theme switches instantly — correct-by-default degradation.
 */
export function toggleTheme(origin?: ThemeRevealOrigin): Theme {
  const next = getActiveTheme() === "dark" ? "light" : "dark";
  if (!origin || !canReveal()) {
    setTheme(next);
    return next;
  }
  const root = document.documentElement;
  root.style.setProperty("--theme-reveal-x", `${origin.x}px`);
  root.style.setProperty("--theme-reveal-y", `${origin.y}px`);
  root.style.setProperty("--theme-reveal-radius", `${coveringRadius(origin)}px`);
  document.startViewTransition(() => {
    setTheme(next);
  });
  return next;
}

// Blocking init script — the consuming app inlines this in <head> before
// first paint so the correct class exists before CSS applies (no FOUC).
// Must stay dependency-free, synchronous, and tiny.
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.classList.toggle('dark',t==='dark')}catch(e){}})();`;
