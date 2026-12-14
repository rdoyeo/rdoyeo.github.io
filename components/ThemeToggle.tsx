'use client';

/**
 * The menu bar's light/dark switch. Light mode is the dark site with every colour inverted
 * (globals.css: a filter on <html>), so purple turns green and black turns white — the home
 * page's halftone included. Every other image is inverted back to its own colours.
 * Light is the default; a switch to dark is kept in localStorage and applied before paint by the script in app/layout.tsx.
 */

import { useLayoutEffect, useSyncExternalStore } from 'react';
import { MODE_KEY } from '@/lib/theme-mode';

const onModeChange = (notify: () => void) => {
  const watcher = new MutationObserver(notify);
  watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'] });
  return () => watcher.disconnect();
};
const isLight = () => document.documentElement.getAttribute('data-mode') === 'light';

function setMode(light: boolean) {
  if (light) document.documentElement.setAttribute('data-mode', 'light');
  else document.documentElement.removeAttribute('data-mode');
  try { localStorage.setItem(MODE_KEY, light ? 'light' : 'dark'); } catch {}
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
    </svg>
  );
}

export default function ThemeToggle({ className }: { className?: string }) {
  const light = useSyncExternalStore(onModeChange, isLight, () => true);

  // in development React's remount resets <html> to its rendered (light) attributes; restore a saved dark before paint
  useLayoutEffect(() => {
    try { if (localStorage.getItem(MODE_KEY) === 'dark') document.documentElement.removeAttribute('data-mode'); } catch {}
  }, []);

  return (
    <button
      type="button"
      onClick={() => setMode(!light)}
      aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
      title={light ? 'Dark mode' : 'Light mode'}
      className={className}
    >
      {light ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}
