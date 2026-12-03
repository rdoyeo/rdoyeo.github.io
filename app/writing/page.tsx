/**
 * /writing — every post, grouped by month, newest first. /writing?lang=ko shows Korean titles;
 * a post with no version in the chosen language shows its other title, marked.
 * /writing?tag=<tag> (the tags on a post link here) shows only the posts with that tag.
 * Styled like the home page hero (see components/MokshaChrome).
 */

import { Suspense } from 'react';
import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import MokshaChrome from '@/components/MokshaChrome';
import PageHeading from '@/components/PageHeading';
import LangSwitch from '@/components/LangSwitch';
import { LANGS, formatDay, formatMonth, getAllPosts, pick, postHref, tagHref } from '@/lib/posts';
import type { Lang, Post } from '@/lib/posts';
import ArchiveLanguage from './ArchiveLanguage';
import './writing.css';

export const metadata: Metadata = { title: 'Writing · Doyeon' };

function WritingArchive({ lang, tag, posts: all }: { lang: Lang; tag?: string; posts: Post[] }) {
  const posts = tag ? all.filter((p) => pick(p, lang).tags.includes(tag)) : all;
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
    <main className="mx-auto box-border flex w-full max-w-[760px] flex-1 flex-col gap-14 px-[clamp(20px,4cqw,32px)] pt-[clamp(40px,7cqw,88px)] pb-28">
      <PageHeading title={lang === 'ko' ? '글' : 'Writing'}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="moksha-label flex flex-wrap items-center gap-3">
            {lang === 'ko' ? '글' : 'Posts'} · {String(posts.length).padStart(2, '0')}
            {tag && (
              <a
                href={tagHref(lang)}
                aria-label={lang === 'ko' ? `태그 ${tag} 필터 해제` : `Clear tag filter ${tag}`}
                className="inline-flex items-center gap-2 rounded-md border border-[var(--teal)]/50 px-2 py-[3px] text-[var(--teal)] no-underline transition-colors hover:border-[var(--teal)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--teal)]"
              >
                #{tag} <span aria-hidden="true">×</span>
              </a>
            )}
          </span>
          <LangSwitch current={lang} hrefs={{ en: '/writing', ko: '/writing?lang=ko' }} />
        </div>
      </PageHeading>

      {posts.length === 0 && <p className="m-0">{lang === 'ko' ? '아직 게시된 글이 없습니다.' : 'No posts published yet.'}</p>}
      {months.map((m) => (
        <section key={m.key} className="flex flex-col gap-3">
          <h2 className="moksha-label m-0">{m.label}</h2>
          <ul className="m-0 flex list-none flex-col p-0">
            {m.rows.map((r) => (
              <li key={r.href} className="border-t border-[var(--line)] last:border-b">
                <a
                  href={r.href}
                  lang={r.lang}
                  className="post-row group box-border flex min-h-[64px] items-baseline gap-6 py-4 pl-4 text-[var(--ink)] no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--teal)]"
                >
                  <span className="moksha-label flex-[0_0_80px] whitespace-nowrap">{r.day}</span>
                  <span className="post-title min-w-0 flex-auto text-[20px] leading-snug">{r.title}</span>
                  {r.only ? (
                    <span className="moksha-label flex-none text-[11px]">{r.lang === 'ko' ? '한국어' : 'ENGLISH'}</span>
                  ) : null}
                  <span aria-hidden="true" className="post-arrow flex-none pr-3 text-[var(--muted)] transition-[transform,color] group-hover:translate-x-1">→</span>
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
