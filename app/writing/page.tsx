/**
 * /writing — every post, grouped by month, newest first. /writing?lang=ko shows Korean titles;
 * a post with no version in the chosen language shows its other title, marked.
 * Styled like the home page hero (see components/MokshaChrome).
 */

import { Suspense } from 'react';
import type { Metadata } from 'next';
import MokshaChrome from '@/components/MokshaChrome';
import MoonTitle from '@/components/MoonTitle';
import LangSwitch from '@/components/LangSwitch';
import { formatDay, formatMonth, getAllPosts, pick, postHref } from '@/lib/posts';
import type { Lang, Post } from '@/lib/posts';
import ArchiveLanguage from './ArchiveLanguage';
import './writing.css';

export const metadata: Metadata = { title: 'Writing · Doyeon' };

function WritingArchive({ lang, posts }: { lang: Lang; posts: Post[] }) {
  const months: { key: string; label: string; rows: { href: string; day: string; title: string; lang: Lang; only: boolean }[] }[] = [];
  for (const post of posts) {
    const key = post.date.slice(0, 7);
    let month = months[months.length - 1];
    if (!month || month.key !== key) {
      month = { key, label: formatMonth(post.date, lang), rows: [] };
      months.push(month);
    }
    const v = pick(post, lang);
    month.rows.push({ href: postHref(post.slug, v.lang), day: formatDay(post.date, lang), title: v.title, lang: v.lang, only: v.lang !== lang });
  }

  return (
    <main className="relative mx-auto box-border flex w-full max-w-[880px] flex-1 flex-col gap-16 px-[clamp(20px,4cqw,32px)] pt-[clamp(48px,8cqw,104px)] pb-28">
      <header className="flex flex-col gap-6">
        <h1 className="m-0 text-[clamp(56px,11cqw,120px)] leading-none text-[var(--crimson)]">
          <MoonTitle text="WRITING" className="split" />
        </h1>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="moksha-label">
            {lang === 'ko' ? '글' : 'Posts'} · {String(posts.length).padStart(2, '0')}
          </span>
          <LangSwitch current={lang} hrefs={{ en: '/writing', ko: '/writing?lang=ko' }} />
        </div>
      </header>

      {posts.length === 0 && <p className="m-0">{lang === 'ko' ? '아직 게시된 글이 없습니다.' : 'No posts published yet.'}</p>}
      {months.map((m, index) => (
        <section key={m.key} className="relative flex flex-col gap-3">
          <span aria-hidden="true" className="moksha-number right-0"><MoonTitle text={String(index + 1).padStart(2, '0')} /></span>
          <h2 className={`m-0 text-[26px] leading-[1.3] font-bold ${index % 2 ? 'text-[var(--crimson)]' : 'text-[var(--teal)]'}`}>{m.label}</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {m.rows.map((r) => (
              <li key={r.href} className="border-t border-[var(--line)] last:border-b">
                <a
                  href={r.href}
                  lang={r.lang}
                  className="post-row group box-border flex min-h-[64px] items-baseline gap-6 py-4 text-[var(--ink)] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--teal)]"
                >
                  <span className="moksha-label flex-[0_0_80px] whitespace-nowrap">{r.day}</span>
                  <span className="post-title min-w-0 flex-auto text-[22px] leading-snug">{r.title}</span>
                  {r.only ? (
                    <span className="moksha-label flex-none text-[11px]">{r.lang === 'ko' ? '한국어' : 'ENGLISH'}</span>
                  ) : null}
                  <span aria-hidden="true" className="flex-none text-[var(--muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--teal)]">→</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}

export default function WritingPage() {
  const posts = getAllPosts();
  const english = <WritingArchive lang="en" posts={posts} />;
  const korean = <WritingArchive lang="ko" posts={posts} />;
  return (
    <MokshaChrome>
      <Suspense fallback={english}>
        <ArchiveLanguage english={english} korean={korean} />
      </Suspense>
    </MokshaChrome>
  );
}
