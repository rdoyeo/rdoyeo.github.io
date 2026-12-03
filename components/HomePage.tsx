'use client';

/**
 * Doyeon — home page.
 *
 * The hero is a port of pmndrs' "moksha" scroll experience (see components/moksha):
 * 3D type, wobbling photos, a refractive diamond and glass paw prints that parallax as you
 * scroll the hero. It fills the whole page and scrolls inside it, under a transparent menu
 * bar; the footer sits, without a background, at the very end of that scroll.
 * The WebGL scene is loaded on the client only.
 *
 * Styling: Tailwind CSS v4 (uses container queries: `@container`, `@max-[700px]:`).
 */

import dynamic from 'next/dynamic';
import SiteNav from './SiteNav';
import { useSiteTheme } from '../hooks/useSiteTheme';
import SiteFooter from './SiteFooter';
import { siteTheme } from './site-theme';

const MokshaHero = dynamic(() => import('./moksha/MokshaHero'), { ssr: false });

export default function HomePage() {
  const [light, setLight] = useSiteTheme();
  return (
    <div
      data-theme={light ? 'light' : 'dark'}
      className={[
        '@container relative h-dvh min-h-[420px] overflow-clip',
        'font-sans text-base leading-[1.55]',
        siteTheme,
      ].join(' ')}
    >
      <SiteNav light={light} setLight={setLight} transparent />

      <main className="absolute inset-0 overflow-hidden bg-[#0c0f13]">
        <h1 className="sr-only">Doyeon</h1>
        <MokshaHero footer={<SiteFooter />} />
      </main>
    </div>
  );
}
