/** /gallery — artwork and pictures of the dog, in the home hero's theme. Content: content/gallery.ts */

import type { Metadata } from 'next';
import MokshaChrome from '@/components/MokshaChrome';
import MoonTitle from '@/components/MoonTitle';
import GalleryGrid from '@/components/GalleryGrid';
import { GALLERY } from '@/content/gallery';

export const metadata: Metadata = { title: 'Gallery · Doyeon' };

export default function GalleryPage() {
  return (
    <MokshaChrome>
      <main className="relative mx-auto box-border flex w-full max-w-[1120px] flex-1 flex-col gap-20 px-[clamp(20px,4cqw,32px)] pt-[clamp(48px,8cqw,104px)] pb-28">
        <header className="flex flex-col gap-6">
          <h1 className="m-0 text-[clamp(56px,11cqw,120px)] leading-none text-[var(--crimson)]">
            <MoonTitle text="GALLERY" className="split" />
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="m-0 text-[20px]">Things I’ve made, and my dog.</p>
            <nav aria-label="Gallery sections" className="flex gap-6">
              {GALLERY.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="moksha-label no-underline transition-colors hover:text-[var(--teal)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--teal)]">
                  {s.title}
                </a>
              ))}
            </nav>
          </div>
        </header>

        {GALLERY.map((section, index) => (
          <section key={section.id} id={section.id} aria-label={section.title} className="relative flex scroll-mt-24 flex-col gap-8">
            <span aria-hidden="true" className={`moksha-number ${index % 2 ? 'left-0' : 'right-0'}`}><MoonTitle text={String(index + 1).padStart(2, '0')} /></span>
            <h2 className={`m-0 text-[clamp(32px,5cqw,52px)] leading-none ${index % 2 ? 'text-[var(--crimson)]' : 'text-[var(--teal)]'}`}>
              <MoonTitle text={section.title.toUpperCase()} />
            </h2>
            <GalleryGrid section={section} />
          </section>
        ))}
      </main>
    </MokshaChrome>
  );
}
