/**
 * Turns text into SVG outlines of the hero's display face, MOON GET! Heavy, at build time,
 * straight from the typeface.json that three.js uses — so pages outside the 3D scene can
 * set headings in it without shipping a web font. Server-only (reads the file from disk).
 * The face covers Latin letters, digits and punctuation; other characters are skipped.
 */

import fs from 'node:fs';
import path from 'node:path';

type Glyph = { ha: number; o?: string };
type Face = { glyphs: Record<string, Glyph>; resolution: number; ascender: number; descender: number };

let face: Face | null = null;
function load(): Face {
  face ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), 'public', 'moksha', 'moonget-heavy.typeface.json'), 'utf8'));
  return face!;
}

const r = (n: number) => Math.round(n * 10) / 10;

/** One glyph's outline as SVG path data, shifted right by `x`, with y flipped to point down. */
function glyphPath(glyph: Glyph, x: number) {
  if (!glyph.o) return '';
  const t = glyph.o.split(' ');
  const pt = (i: number) => `${r(Number(t[i]) + x)} ${r(-Number(t[i + 1]))}`;
  let d = '';
  for (let i = 0; i < t.length; ) {
    const op = t[i++];
    // typeface.json lists the end point before the control point(s)
    if (op === 'm') { d += `M${pt(i)}`; i += 2; }
    else if (op === 'l') { d += `L${pt(i)}`; i += 2; }
    else if (op === 'q') { d += `Q${pt(i + 2)} ${pt(i)}`; i += 4; }
    else if (op === 'b') { d += `C${pt(i + 2)} ${pt(i + 4)} ${pt(i)}`; i += 6; }
    else if (op === 'z') d += 'Z';
  }
  return d;
}

export type Outline = { d: string; width: number; ascender: number; descender: number };

/** Lays out a single line of text; units are the font's (1000 per em). */
export function outline(text: string): Outline {
  const f = load();
  let x = 0;
  let d = '';
  for (const ch of text) {
    const glyph = f.glyphs[ch] ?? (ch === ' ' ? { ha: f.resolution * 0.3 } : undefined);
    if (!glyph) continue;
    d += glyphPath(glyph, x);
    x += glyph.ha;
  }
  return { d, width: x, ascender: f.ascender, descender: f.descender };
}

/** whether the face has a glyph for every character of `text` (it has no Hangul, for one) */
export function covers(text: string): boolean {
  const f = load();
  return [...text].every((ch) => /\s/.test(ch) || ch in f.glyphs);
}
