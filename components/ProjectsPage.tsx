'use client';

/**
 * Doyeon — /projects.
 *
 * The hero is a port of pmndrs' "moksha" scroll experience (see components/moksha):
 * 3D type, wobbling photos and glass paw prints that parallax, on black, as you
 * scroll the hero. It fills the whole page and scrolls inside it, under a transparent menu
 * bar; the footer sits, without a background, at the very end of that scroll.
 * The WebGL scene is loaded on the client only.
 *
 * Styling: Tailwind CSS v4 (uses container queries: `@container`, `@max-[700px]:`).
 */

import dynamic from 'next/dynamic';
import SiteNav from './SiteNav';
import SiteFooter from './SiteFooter';

const MokshaHero = dynamic(() => import('./moksha/MokshaHero'), { ssr: false });

export default function ProjectsPage() {
  return (
    <div className="@container relative h-dvh min-h-[420px] overflow-clip bg-[var(--ground)] font-sans text-base leading-[1.55] text-[var(--ink)]">
      <SiteNav transparent />

      <main className="absolute inset-0 overflow-hidden bg-black">
        <h1 className="sr-only">Projects</h1>
        <MokshaHero footer={<SiteFooter />} />
      </main>
    </div>
  );
}
