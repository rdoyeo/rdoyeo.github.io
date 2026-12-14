/**
 * Everything the nav's search can find: posts (each language) and projects. Built at build time into /search.json (app/search.json/route.ts); server-only.
 */

import { PROJECTS } from '@/content/projects';
import { LANGS, getAllPosts, postHref } from './posts';

export type SearchEntry = {
  kind: 'Post' | 'Project';
  title: string;
  href: string;
  /** shown under the title */
  detail: string;
  /** searched, not shown: body text, tags, descriptions */
  text: string;
  lang?: string;
};

/** Markdown to plain words: no math, code, links' URLs, or markup */
function plain(md: string) {
  return md
    .replace(/```[\s\S]*?```|\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[@[^\]]*\]/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^:::\w*(?:\[([^\]]*)\])?.*$/gm, ' $1 ')
    .replace(/[#>*_`~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function searchIndex(): SearchEntry[] {
  const entries: SearchEntry[] = [];
  for (const post of getAllPosts()) {
    for (const lang of LANGS) {
      const v = post.versions[lang];
      if (!v) continue;
      entries.push({
        kind: 'Post', lang, title: v.title, href: postHref(post.slug, lang),
        detail: [v.date, ...v.tags].join(' · '),
        text: `${v.tags.join(' ')} ${plain(v.body)}`,
      });
    }
  }
  PROJECTS.forEach((p, i) => entries.push({
    kind: 'Project', title: p.name, href: `/projects#project-${i + 1}`,
    detail: `${p.status} · ${p.date}`,
    text: `${p.tagline} ${p.desc.join('')} ${p.stack}`,
  }));
  return entries;
}
