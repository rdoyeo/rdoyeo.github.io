/**
 * Hidden for now: the leading underscore keeps Next from routing this folder. Rename it back to
 * app/gallery, and turn the Gallery link (components/SiteNav.tsx) and the hero's outro link
 * (components/moksha/store.ts) back on, to bring the page back.
 *
 * /gallery — pictures of the dog, in the home hero's theme. Content: content/gallery.ts
 * One Aceternity parallax scroll (components/ui/parallax-scroll.tsx): pictures in up to three
 * columns that drift apart as you scroll down the page; the columns follow the page's width, the
 * pictures keep their own shapes, and each opens in a large view with a magnifier.
 */

import type { Metadata } from 'next';
import MokshaChrome from '@/components/MokshaChrome';
import { ParallaxScroll } from '@/components/ui/parallax-scroll';
import { GALLERY } from '@/content/gallery';

export const metadata: Metadata = { title: 'Gallery · Doyeon' };

export default function GalleryPage() {
  return (
    <MokshaChrome>
      <main className="mx-auto box-border flex w-full max-w-[1120px] flex-1 flex-col gap-12 px-[clamp(20px,4cqw,32px)] pt-[clamp(40px,7cqw,88px)] pb-12">
        <h1 className="sr-only">Gallery</h1>

        {GALLERY.length > 0 ? (
          <ParallaxScroll images={GALLERY} />
        ) : (
          <p className="m-0 rounded-xl border border-dashed border-[var(--line-strong)] px-6 py-12 text-center">Pictures coming soon.</p>
        )}
      </main>
    </MokshaChrome>
  );
}
