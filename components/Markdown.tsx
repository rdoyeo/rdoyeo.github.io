/* eslint-disable @next/next/no-img-element -- Markdown images have author-defined URLs and dimensions. */
/**
 * Renders a post's Markdown: GitHub-flavoured Markdown (tables, footnotes, task lists),
 * LaTeX with KaTeX ($inline$, $$display$$, \begin{CD} commutative diagrams, \begin{aligned} …),
 * theorem/definition/proof blocks (lib/remark-env.ts), citations with a bibliography
 * (lib/remark-cite.ts), and figures from images.
 * Runs on the server: no math or Markdown code is shipped to the browser.
 */

import ReactMarkdown from 'react-markdown';
import type { Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import remarkDirective from 'remark-directive';
import rehypeKatex from 'rehype-katex';
import remarkEnv from '@/lib/remark-env';
import remarkCite from '@/lib/remark-cite';
import type { Reference } from '@/lib/remark-cite';
import type { Lang } from '@/lib/posts';

// a paragraph holding only an image becomes a figure; the image's title (or alt) is the caption
const components: Components = {
  p({ node, children, ...rest }) {
    const kids = node?.children ?? [];
    const only = kids.length === 1 ? kids[0] : null;
    if (only && only.type === 'element' && only.tagName === 'img') {
      const { src, alt, title } = only.properties as { src?: string; alt?: string; title?: string };
      const caption = title || alt;
      return (
        <figure>
          <img src={src} alt={alt ?? ''} loading="lazy" />
          {caption ? <figcaption>{caption}</figcaption> : null}
        </figure>
      );
    }
    return <p {...rest}>{children}</p>;
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- node is react-markdown's, not an attribute
  a({ node, href, children, ...rest }) {
    const external = href?.startsWith('http');
    return (
      <a {...rest} href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {children}
      </a>
    );
  },
};

export default function Markdown({ source, lang, references = {} }: { source: string; lang: Lang; references?: Record<string, Reference> }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath, remarkDirective, [remarkEnv, { lang }], [remarkCite, { references, lang }]]}
      rehypePlugins={[[rehypeKatex, { strict: 'ignore', throwOnError: false, trust: false }]]}
      components={components}
    >
      {source}
    </ReactMarkdown>
  );
}
