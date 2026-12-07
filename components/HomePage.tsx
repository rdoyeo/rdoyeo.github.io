/**
 * Doyeon — home page: a short introduction over the halftone sunset (HalftoneHero), which fills
 * the screen under a transparent menu bar, then the
 * newest post in full, set as on its own page. The 3D project scroll lives at /projects.
 */

import Link from 'next/link';
import MokshaChrome from '@/components/MokshaChrome';
import HalftoneHero from '@/components/HalftoneHero';
import PostArticle, { SMALL } from '@/components/PostArticle';
import { pick, type Post } from '@/lib/posts';

const WIDTH = 'mx-auto box-border w-full max-w-[720px] px-[clamp(20px,4cqw,32px)]';

export default function HomePage({ latest }: { latest: Post | null }) {
  const version = latest && pick(latest, 'en');
  return (
    <MokshaChrome progress nav="transparent">
      <main className="flex flex-1 flex-col font-serif">
        <HalftoneHero image="/moksha/sky.jpg" className="flex h-svh min-h-[520px] flex-col justify-end">
          <div className={`${WIDTH} flex flex-col gap-5 pb-[clamp(36px,6cqw,64px)]`}>
            <h1 className="m-0 text-[clamp(52px,9cqw,92px)] leading-none font-normal tracking-[-0.01em] text-white">Doyeon Kim</h1>
            <p className="m-0 max-w-[34ch] text-[clamp(20px,2.4cqw,23px)] leading-[1.45] text-[#c9ccd1]">
              I study <span className="text-white">mathematics and history</span> at Grinnell, build software for
              engineers, and write about whatever I can&apos;t stop thinking about. <em>And then there&apos;s my dog.</em>
            </p>
            <p className={`${SMALL} m-0 flex gap-5 text-[var(--muted)]`}>
              <span><span aria-hidden="true" className="text-[var(--accent)]">● </span>Grinnell, IA</span>
              <span><span aria-hidden="true" className="text-[var(--accent)]">● </span>Seoul</span>
            </p>
          </div>
        </HalftoneHero>

        <div lang={version?.lang} className={`${WIDTH} flex flex-col gap-10 pt-[clamp(48px,8cqw,88px)] pb-24`}>
          <p className={`${SMALL} m-0 text-[var(--accent)]`}>Latest writing</p>
          {latest && version ? (
            <>
              <PostArticle post={latest} version={version} link />
              <Link href="/writing" className={`${SMALL} self-start border-t border-[var(--line)] pt-6 text-[var(--muted)] no-underline transition-colors hover:text-[var(--ink)]`}>
                All writing →
              </Link>
            </>
          ) : (
            <p className="m-0">Nothing published yet. <Link href="/writing" className="text-[var(--ink)]">The writing page</Link> will have it first.</p>
          )}
        </div>
      </main>
    </MokshaChrome>
  );
}
