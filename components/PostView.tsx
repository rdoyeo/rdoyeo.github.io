import MokshaChrome from '@/components/MokshaChrome';
import PostArticle, { SMALL } from '@/components/PostArticle';
import type { Post, PostVersion } from '@/lib/posts';

export default function PostView({ post, version }: { post: Post; version: PostVersion }) {
  const ko = version.lang === 'ko';
  const backHref = ko ? '/writing?lang=ko' : '/writing';
  const backLabel = ko ? '모든 글' : 'All writing';
  const linkCls = `${SMALL} inline-flex min-h-11 items-center gap-2 text-[var(--muted)] no-underline transition-colors hover:text-[var(--ink)] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--accent)]`;

  return (
    <MokshaChrome progress>
      <main lang={version.lang} className="font-serif mx-auto box-border flex w-full max-w-[720px] flex-1 flex-col gap-10 px-[clamp(20px,4cqw,32px)] pt-[clamp(40px,7cqw,80px)] pb-24">
        <a href={backHref} className={`${linkCls} self-start`}>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          {backLabel}
        </a>

        <PostArticle post={post} version={version} />

        <nav aria-label="Post" className={`${SMALL} flex flex-wrap justify-between gap-4 border-t border-[var(--line)] pt-6`}>
          <a href={backHref} className={linkCls}>{backLabel}</a>
          <a href="#top" className={linkCls}>{ko ? '맨 위로' : 'Back to top'}</a>
        </nav>
      </main>
    </MokshaChrome>
  );
}
