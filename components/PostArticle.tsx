import LangSwitch from '@/components/LangSwitch';
import Markdown from '@/components/Markdown';
import ZoomableArticle from '@/components/ZoomableArticle';
import { LANGS, formatDate, postHref, tagHref } from '@/lib/posts';
import type { Post, PostVersion } from '@/lib/posts';

export const SMALL = 'font-mono text-[12px] font-medium tracking-[0.08em] uppercase';

/**
 * A post as it reads on its page: title, date, reading time, tags, language switch, then the
 * body. On the post's own page the title is the page's h1; elsewhere (the home page) pass
 * `link` to make it an h2 linking to the post.
 */
export default function PostArticle({ post, version, link = false }: { post: Post; version: PostVersion; link?: boolean }) {
  const ko = version.lang === 'ko';
  const hrefs = Object.fromEntries(LANGS.filter((l) => post.versions[l]).map((l) => [l, postHref(post.slug, l)]));
  const Title = link ? 'h2' : 'h1';
  return (
    <>
      <header className="flex flex-col gap-[18px]">
        <Title className="m-0 text-[clamp(36px,6cqw,56px)] leading-[1.1] font-bold tracking-[-0.01em]">
          {link ? (
            <a href={postHref(post.slug, version.lang)} className="text-[var(--ink)] no-underline transition-colors hover:text-[var(--accent)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]">
              {version.title}
            </a>
          ) : version.title}
        </Title>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <div className={`${SMALL} flex flex-wrap items-center gap-x-4 gap-y-2 text-[var(--muted)]`}>
            <time dateTime={version.date}>{formatDate(version.date, version.lang)}</time>
            <span aria-hidden="true">·</span>
            <span>{ko ? `${version.minutes}분` : `${version.minutes} min read`}</span>
            {version.tags.length > 0 && (
              <span className="flex flex-wrap gap-2">
                {version.tags.map((t) => (
                  <a
                    key={t}
                    href={tagHref(version.lang, t)}
                    aria-label={ko ? `태그 ${t}의 모든 글` : `All posts tagged ${t}`}
                    className="rounded-md border border-[var(--accent)]/50 px-2 py-[3px] text-[var(--accent)] no-underline transition-colors hover:border-[var(--accent)] hover:bg-[var(--accent)]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  >
                    {t}
                  </a>
                ))}
              </span>
            )}
          </div>
          <LangSwitch current={version.lang} hrefs={hrefs} />
        </div>
      </header>

      <ZoomableArticle ko={ko} className="prose flex flex-col gap-6 border-t border-[var(--line)] pt-10">
        <Markdown source={version.body} lang={version.lang} references={version.references} />
      </ZoomableArticle>
    </>
  );
}
