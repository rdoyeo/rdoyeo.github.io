'use client';

/**
 * Page chrome in the home hero's theme (pmndrs "moksha"): the scene's near-black ground,
 * Sulphur Point text in grey with white headings, the teal and crimson accents, a glass menu
 * bar, and the scene's tilted black stripe behind everything. Used by Writing and Gallery.
 * Always dark: the hero is.
 */

import type { CSSProperties, ReactNode } from 'react';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';
import { useSiteTheme } from '../hooks/useSiteTheme';
import { sulphur } from './moksha/font';
import './moksha-page.css';

// the site's theme variables, retuned to the hero's palette
const VARS = {
  '--ground': '#0c0f13',
  '--surface': '#11151b',
  '--raised': '#1a1e2a',
  '--line': '#1f242d',
  '--line-strong': '#3a4150',
  '--image-border': '#2a303b',
  '--ink': '#ffffff',
  '--muted': '#8b8b8b',
  '--green-text': '#2fe8c3',
  '--teal': '#2fe8c3',
  '--crimson': '#d40749',
} as CSSProperties;

export default function MokshaChrome({ children, progress = false }: { children: ReactNode; progress?: boolean }) {
  const [light, setLight] = useSiteTheme();
  return (
    <div
      id="top"
      data-theme="dark"
      style={VARS}
      className={`moksha-page ${sulphur.variable} @container relative isolate flex min-h-dvh flex-col bg-[var(--ground)] text-[18px] leading-[1.6] text-[var(--muted)]`}
    >
      <div aria-hidden="true" className="moksha-stripe" />
      <SiteNav light={light} setLight={setLight} progress={progress} glass />
      {children}
      <SiteFooter />
    </div>
  );
}
