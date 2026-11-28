import { ThemeToggle } from '@katha/ui/components/theme-toggle';
import {
  getActiveTheme,
  resolveInitialTheme,
  setTheme,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  toggleTheme,
} from '@katha/ui/lib/theme';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

// Minimal DOM doubles — enough surface for the theme module's guarded access.
function stubBrowser({
  stored = null as string | null,
  systemDark = false,
  startDark = false,
  reducedMotion = false,
  withViewTransitions = false,
} = {}) {
  const classes = new Set<string>(startDark ? ['dark'] : []);
  const store = new Map<string, string>(stored ? [[THEME_STORAGE_KEY, stored]] : []);
  const styleProps = new Map<string, string>();
  const transitions: Array<() => void> = [];
  // Build the double conditionally — a missing startViewTransition must be
  // absent entirely, mirroring browsers without the API.
  const documentDouble: Record<string, unknown> = {
    documentElement: {
      classList: {
        toggle: (cls: string, force: boolean) => (force ? classes.add(cls) : classes.delete(cls)),
        contains: (cls: string) => classes.has(cls),
      },
      style: {
        setProperty: (key: string, value: string) => void styleProps.set(key, value),
      },
    },
  };
  if (withViewTransitions) {
    documentDouble.startViewTransition = (update: () => void) => {
      transitions.push(update);
      update();
    };
  }
  vi.stubGlobal('document', documentDouble);
  vi.stubGlobal('window', {
    innerWidth: 1280,
    innerHeight: 800,
    matchMedia: (query: string) => ({
      matches:
        (systemDark && query === '(prefers-color-scheme: dark)') ||
        (reducedMotion && query === '(prefers-reduced-motion: reduce)'),
    }),
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
    },
  });
  return { store, classes, styleProps, transitions };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('theme resolution', () => {
  it('falls back to light in SSR where no window exists', () => {
    expect(resolveInitialTheme()).toBe('light');
    expect(getActiveTheme()).toBe('light');
  });

  it('follows the system preference when nothing is stored', () => {
    stubBrowser({ systemDark: true });
    expect(resolveInitialTheme()).toBe('dark');
  });

  it('prefers the stored explicit choice over the system', () => {
    stubBrowser({ stored: 'light', systemDark: true });
    expect(resolveInitialTheme()).toBe('light');
  });

  it('ignores corrupted storage values and falls back to system', () => {
    stubBrowser({ stored: 'blue', systemDark: true });
    expect(resolveInitialTheme()).toBe('dark');
  });
});

describe('theme mutation', () => {
  it('setTheme applies the class and persists the choice', () => {
    const { store, classes } = stubBrowser();
    setTheme('dark');
    expect(classes.has('dark')).toBe(true);
    expect(store.get(THEME_STORAGE_KEY)).toBe('dark');
  });

  it('toggleTheme without origin flips instantly and returns the new value', () => {
    stubBrowser({ startDark: true });
    expect(toggleTheme()).toBe('light');
    expect(toggleTheme()).toBe('dark');
  });

  it('never throws during SSR', () => {
    expect(() => {
      setTheme('dark');
      toggleTheme();
      toggleTheme({ x: 10, y: 10 });
    }).not.toThrow();
  });
});

describe('circular reveal', () => {
  it('runs the switch inside a view transition with reveal geometry', () => {
    const { classes, styleProps, transitions } = stubBrowser({ withViewTransitions: true });
    const next = toggleTheme({ x: 1200, y: 40 });

    expect(next).toBe('dark');
    expect(transitions).toHaveLength(1);
    expect(classes.has('dark')).toBe(true);
    expect(styleProps.get('--theme-reveal-x')).toBe('1200px');
    expect(styleProps.get('--theme-reveal-y')).toBe('40px');
    // Farthest corner from (1200,40) in a 1280x800 viewport is (0,800):
    // horizontal distance 1200, vertical distance 760.
    expect(styleProps.get('--theme-reveal-radius')).toBe(`${Math.hypot(1200, 760)}px`);
  });

  it('switches instantly when the API is missing', () => {
    const { classes, styleProps } = stubBrowser({ withViewTransitions: false });
    toggleTheme({ x: 100, y: 100 });
    expect(classes.has('dark')).toBe(true);
    expect(styleProps.size).toBe(0);
  });

  it('switches instantly for reduced-motion users even when the API exists', () => {
    const { classes, styleProps, transitions } = stubBrowser({
      withViewTransitions: true,
      reducedMotion: true,
    });
    toggleTheme({ x: 100, y: 100 });
    expect(classes.has('dark')).toBe(true);
    expect(transitions).toHaveLength(0);
    expect(styleProps.size).toBe(0);
  });
});

describe('THEME_INIT_SCRIPT', () => {
  it('reads the same storage key and the dark media query', () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain('prefers-color-scheme: dark');
    expect(THEME_INIT_SCRIPT).toContain("classList.toggle('dark'");
  });
});

describe('ThemeToggle', () => {
  it('renders both crossfading icons and an accessible label', () => {
    const markup = renderToStaticMarkup(<ThemeToggle />);

    expect(markup).toContain('<button');
    expect(markup).toContain('Toggle color theme');
    expect(markup).toContain('sr-only');
    // Sun + Moon icons are both present; CSS decides which is visible.
    expect(markup.match(/<svg/g)?.length).toBe(2);
  });

  it('carries no client state — identical markup on every render', () => {
    expect(renderToStaticMarkup(<ThemeToggle />)).toBe(renderToStaticMarkup(<ThemeToggle />));
  });
});
