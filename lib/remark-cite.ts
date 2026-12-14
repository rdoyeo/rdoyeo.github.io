/**
 * Citations and a bibliography. A post lists its sources in front matter:
 *
 *   references:
 *     bayer1973:
 *       authors: ['Bayer, B. E.']        # "Surname, Initials", quoted, in order
 *       year: 1973                       # optional; "n.d." without one
 *       title: An optimum method for …
 *       pages: pp. 26-11 to 26-15        # optional, shown in brackets after the title
 *       container: IEEE International Conference on Communications   # journal, venue, publisher…
 *       doi: 10.1364/AO.59.000201        # or url:
 *
 * and cites them in the text as [@bayer1973], or several at once as [@a; @b]. Each citation
 * becomes "(Bayer, 1973)" linking to its entry in a Bibliography at the end of the post, and
 * each entry links back to the paragraphs (¶) that cite it.
 */

import { visit } from 'unist-util-visit';
import type { Root, Paragraph, PhrasingContent, RootContent, Text } from 'mdast';
import type { Lang } from './posts';

export type Reference = {
  authors: string[];
  year?: string;
  title: string;
  pages?: string;
  container?: string;
  doi?: string;
  url?: string;
};

type Data = { hName?: string; hProperties?: Record<string, string | string[]> };
const tag = <T extends RootContent | PhrasingContent>(node: T, hName: string, className?: string, extra: Record<string, string> = {}): T => {
  node.data = { ...(node.data ?? {}), hName, hProperties: { ...(className ? { className: [className] } : {}), ...extra } } as Data;
  return node;
};
const text = (value: string): Text => ({ type: 'text', value });

/** "Henderson, M. M." → "Henderson"; an organisation without a comma stays whole */
const surname = (author: string) => author.split(',')[0].trim();

/** Henderson / Henderson & Luo / Henderson et al. */
function shortAuthors(r: Reference): string {
  const a = r.authors.map(surname);
  if (a.length === 0) return r.title;
  if (a.length === 1) return a[0];
  if (a.length === 2) return `${a[0]} & ${a[1]}`;
  return `${a[0]} et al.`;
}

const year = (r: Reference) => (r.year ? String(r.year) : 'n.d.');
const stop = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);

const CITE = /\[(@[\w:-]+(?:\s*;\s*@[\w:-]+)*)\]/g;
export const citeId = (key: string, n: number) => `cite-${key}-${n}`;
export const refId = (key: string) => `ref-${key}`;

/** front matter → references, skipping malformed entries */
export function readReferences(raw: unknown): Record<string, Reference> {
  const out: Record<string, Reference> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [key, v] of Object.entries(raw as Record<string, Record<string, unknown>>)) {
    if (!v || typeof v !== 'object' || !v.title) continue;
    const str = (x: unknown) => (x === undefined || x === null || x === '' ? undefined : String(x));
    out[key] = {
      authors: Array.isArray(v.authors) ? v.authors.map(String) : v.authors ? [String(v.authors)] : [],
      year: str(v.year),
      title: String(v.title),
      pages: str(v.pages),
      container: str(v.container),
      doi: str(v.doi),
      url: str(v.url),
    };
  }
  return out;
}

export default function remarkCite(options: { references: Record<string, Reference>; lang: Lang }) {
  const { references, lang } = options;
  return (tree: Root) => {
    if (Object.keys(references).length === 0) return;

    // key → the paragraph numbers citing it, and how many times it has been cited
    const cited = new Map<string, { n: number; para: number }[]>();
    let para = 0;

    visit(tree, (node) => {
      if (node.type === 'paragraph') para++;
      if (node.type !== 'paragraph' && node.type !== 'heading' && node.type !== 'tableCell') return;
      const here = para;
      visit(node, 'text', (t: Text, index, parent) => {
        if (!parent || index === undefined || !t.value.includes('[@')) return;
        const out: PhrasingContent[] = [];
        let last = 0;
        for (const m of t.value.matchAll(CITE)) {
          const keys = m[1].split(';').map((k) => k.trim().slice(1));
          if (!keys.every((k) => references[k])) continue; // unknown keys stay as written
          if (m.index > last) out.push(text(t.value.slice(last, m.index)));

          // (Ulichney, 1987, 1993; Bayer, 1973): one author's works share their name
          const parts: PhrasingContent[] = [text('(')];
          keys.forEach((k, i) => {
            const r = references[k];
            const sameAuthor = i > 0 && shortAuthors(references[keys[i - 1]]) === shortAuthors(r);
            if (i > 0) parts.push(text(sameAuthor ? ', ' : '; '));
            const uses = cited.get(k) ?? [];
            const n = uses.length + 1;
            uses.push({ n, para: here });
            cited.set(k, uses);
            parts.push(tag<PhrasingContent>(
              { type: 'link', url: `#${refId(k)}`, children: [text(sameAuthor ? year(r) : `${shortAuthors(r)}, ${year(r)}`)] },
              'a', 'cite', { id: citeId(k, n), title: `${shortAuthors(r)} (${year(r)}). ${r.title}` },
            ));
          });
          parts.push(text(')'));
          out.push(tag<PhrasingContent>({ type: 'emphasis', children: parts }, 'span', 'citation'));
          last = m.index + m[0].length;
        }
        if (out.length === 0) return;
        if (last < t.value.length) out.push(text(t.value.slice(last)));
        (parent.children as PhrasingContent[]).splice(index, 1, ...out);
        return index + out.length;
      });
      return 'skip';
    });

    const entries = Object.entries(references).sort(([, a], [, b]) => {
      const x = (a.authors[0] ? surname(a.authors[0]) : a.title).localeCompare(b.authors[0] ? surname(b.authors[0]) : b.title);
      return x || year(a).localeCompare(year(b));
    });

    const items = entries.map(([key, r]) => {
      const kids: PhrasingContent[] = [];
      if (r.authors.length) {
        const names = r.authors.length === 1 ? r.authors[0] : `${r.authors.slice(0, -1).join(', ')}, & ${r.authors[r.authors.length - 1]}`;
        kids.push(tag<PhrasingContent>({ type: 'strong', children: [text(stop(names))] }, 'span', 'bib-authors'), text(' '));
      }
      kids.push(text(`(${year(r)}). `));
      kids.push({ type: 'emphasis', children: [text(r.title)] });
      if (r.pages) kids.push(text(` (${r.pages})`));
      kids.push(text('.'));
      if (r.container) kids.push(text(` ${stop(r.container)}`));
      const href = r.doi ? `https://doi.org/${r.doi}` : r.url;
      if (href) kids.push(text(' '), tag<PhrasingContent>({ type: 'link', url: href, children: [text(href)] }, 'a', 'bib-link'));

      // ↩ ¶3 ¶5: one link per citing paragraph, to its first citation there
      const seen = new Set<number>();
      const back = (cited.get(key) ?? []).filter((u) => !seen.has(u.para) && seen.add(u.para));
      if (back.length) {
        const links: PhrasingContent[] = [tag<PhrasingContent>(text('↩'), 'span', undefined, { 'aria-hidden': 'true' })];
        for (const u of back) {
          links.push(text(' '), tag<PhrasingContent>(
            { type: 'link', url: `#${citeId(key, u.n)}`, children: [text(`¶${u.para}`)] },
            'a', undefined, { 'aria-label': lang === 'ko' ? `${u.para}번째 문단으로` : `Back to paragraph ${u.para}` },
          ));
        }
        kids.push(text(' '), tag<PhrasingContent>({ type: 'emphasis', children: links }, 'span', 'bib-back'));
      }
      return tag<RootContent>({ type: 'listItem', spread: false, children: [{ type: 'paragraph', children: kids } as Paragraph] }, 'li', undefined, { id: refId(key) });
    });

    tree.children.push(tag<RootContent>({
      type: 'blockquote',
      children: [
        tag<RootContent>({ type: 'heading', depth: 2, children: [text(lang === 'ko' ? '참고문헌' : 'Bibliography')] }, 'h2', undefined, { id: 'bibliography' }),
        tag<RootContent>({ type: 'list', ordered: false, spread: false, children: items } as RootContent, 'ul'),
      ],
    } as RootContent, 'section', 'bibliography'));
  };
}
