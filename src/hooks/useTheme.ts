import { useCallback, useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'mutu_paud_360_theme_v1';
const THEME_EVENT = 'mutu-paud-theme-change';

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.setAttribute('data-theme', 'dark');
  } else {
    root.classList.remove('dark');
    root.setAttribute('data-theme', 'light');
  }
}

function triggerFallbackRadialWave(x: number, y: number, radius: number, nextTheme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const wave = document.createElement('span');
  wave.className = 'theme-radial-fallback';
  wave.style.left = `${x}px`;
  wave.style.top = `${y}px`;
  wave.style.width = `${radius * 2}px`;
  wave.style.height = `${radius * 2}px`;
  wave.style.background =
    nextTheme === 'dark'
      ? 'radial-gradient(circle, rgba(196,181,253,0.28) 0%, rgba(19,17,28,0.55) 62%, transparent 100%)'
      : 'radial-gradient(circle, rgba(253,230,138,0.34) 0%, rgba(247,248,252,0.55) 62%, transparent 100%)';
  document.body.appendChild(wave);
  window.setTimeout(() => {
    wave.remove();
  }, 620);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    applyThemeToDom(theme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Keep multiple ThemeToggle instances synchronized across the app
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onSync = (ev: Event) => {
      const next = (ev as CustomEvent<ThemeMode>).detail;
      if (next === 'dark' || next === 'light') {
        setThemeState(next);
      }
    };
    window.addEventListener(THEME_EVENT, onSync);
    return () => window.removeEventListener(THEME_EVENT, onSync);
  }, []);

  const broadcastTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    applyThemeToDom(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent<ThemeMode>(THEME_EVENT, { detail: next }));
    }
  }, []);

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number }) => {
      const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
      if (typeof window === 'undefined' || typeof document === 'undefined') {
        broadcastTheme(next);
        return;
      }

      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const x = origin?.x ?? window.innerWidth - 48;
      const y = origin?.y ?? 36;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const doc = document as DocumentWithViewTransition;
      if (doc.startViewTransition && !prefersReducedMotion) {
        const root = document.documentElement;
        root.style.setProperty('--theme-origin-x', `${x}px`);
        root.style.setProperty('--theme-origin-y', `${y}px`);
        root.style.setProperty('--theme-end-radius', `${endRadius}px`);
        root.classList.add('theme-radial-transitioning');

        const transition = doc.startViewTransition(() => {
          broadcastTheme(next);
        });

        transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${endRadius}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 560,
                easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                pseudoElement: '::view-transition-new(root)',
              }
            );
          })
          .catch(() => {
            // fallback already applied
          });

        transition.finished
          .finally(() => {
            root.classList.remove('theme-radial-transitioning');
          })
          .catch(() => {
            root.classList.remove('theme-radial-transitioning');
          });
      } else {
        if (!prefersReducedMotion) {
          triggerFallbackRadialWave(x, y, endRadius, next);
        }
        broadcastTheme(next);
      }
    },
    [theme, broadcastTheme]
  );

  return { theme, isDark: theme === 'dark', setTheme: broadcastTheme, toggleTheme };
}
