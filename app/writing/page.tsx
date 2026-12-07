/**
 * /writing — every post, grouped by month, newest first. /writing?lang=ko shows Korean titles;
 * a post with no version in the chosen language shows its other title, marked.
 * /writing?tag=<tag> (the tags on a post link here) shows only the posts with that tag.
 * In the home page's dark palette (components/MokshaChrome), set in the blog's serif.
 */

import { Suspense } from 'react';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import MokshaChrome from '@/components/MokshaChrome';
import LangSwitch from '@/components/LangSwitch';
import { LANGS, formatMonth, getAllPosts, pick, postHref, tagHref } from '@/lib/posts';
import type { Lang, Post } from '@/lib/posts';
import ArchiveLanguage from './ArchiveLanguage';
import './writing.css';

export const metadata: Metadata = { title: 'Writing · Doyeon' };

function WritingArchive({ lang, tag, posts: all }: { lang: Lang; tag?: string; posts: Post[] }) {
  const posts = tag ? all.filter((p) => pick(p, lang).tags.includes(tag)) : all;
  const months: { key: string; label: string; rows: { href: string; title: string; lang: Lang; only: boolean }[] }[] = [];
  for (const post of posts) {
    const key = post.date.slice(0, 7);
    let month = months[months.length - 1];
    if (!month || month.key !== key) {
      month = { key, label: formatMonth(post.date, lang), rows: [] };
      months.push(month);
    }
    const v = pick(post, lang);
    month.rows.push({ href: postHref(post.slug, v.lang), title: v.title, lang: v.lang, only: v.lang !== lang });
  }

  return (
    <main className="font-serif mx-auto box-border flex w-full max-w-[760px] flex-1 flex-col gap-16 px-[clamp(20px,4cqw,32px)] pt-[clamp(40px,7cqw,88px)] pb-28">
      <header className="flex flex-col gap-5">
        <h1 className="m-0 text-[clamp(34px,4.5cqw,44px)] leading-tight font-semibold">{lang === 'ko' ? '글' : 'Writing'}</h1>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="moksha-label flex flex-wrap items-center gap-3">
            {lang === 'ko' ? '글' : 'Posts'} · {String(posts.length).padStart(2, '0')}
            {tag && (
              <a
                href={tagHref(lang)}
                aria-label={lang === 'ko' ? `태그 ${tag} 필터 해제` : `Clear tag filter ${tag}`}
                className="inline-flex items-center gap-2 rounded-md border border-[var(--accent)]/50 px-2 py-[3px] text-[var(--accent)] no-underline transition-colors hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                #{tag} <span aria-hidden="true">×</span>
              </a>
            )}
          </span>
          <LangSwitch current={lang} hrefs={{ en: '/writing', ko: '/writing?lang=ko' }} />
        </div>
      </header>

      {posts.length === 0 && <p className="m-0">{lang === 'ko' ? '아직 게시된 글이 없습니다.' : 'No posts published yet.'}</p>}
      {months.map((m) => (
        <section key={m.key} className="flex flex-col gap-4">
          <h2 className="m-0 text-[clamp(24px,3vw,28px)] leading-tight font-semibold">{m.label}</h2>
          <ul className="m-0 flex list-disc flex-col gap-3 pl-[1.6em] marker:text-[var(--ink)]">
            {m.rows.map((r) => (
              <li key={r.href} className="text-[20px] leading-snug">
                <a
                  href={r.href}
                  lang={r.lang}
                  className="text-[var(--accent)] no-underline decoration-1 underline-offset-4 hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  {r.title}
                </a>
                {r.only ? (
                  <span className="moksha-label ml-3 text-[11px]">{r.lang === 'ko' ? '한국어' : 'ENGLISH'}</span>
                ) : null}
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
  // the site is a static export, so every language × tag view is rendered here and picked in the browser
  const views: Record<string, ReactNode> = {};
  for (const lang of LANGS) {
    views[`${lang}:`] = <WritingArchive lang={lang} posts={posts} />;
    for (const tag of new Set(posts.flatMap((p) => pick(p, lang).tags))) {
      views[`${lang}:${tag}`] = <WritingArchive lang={lang} tag={tag} posts={posts} />;
    }
  }
  const english = views['en:'];
  return (
    <MokshaChrome>
      <Suspense fallback={english}>
        <ArchiveLanguage views={views} fallback={english} />
      </Suspense>
    </MokshaChrome>
  );
}
