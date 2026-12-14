'use client';

/**
 * The home page's hero: `children` over a slowly forming picture of the eigenvalues of random
 * Bohemian matrices (lib/bohemian.ts). Each picture takes one family of matrices, samples tens of
 * thousands of them a few milliseconds per frame, and plots every eigenvalue in the complex plane
 * as a density: each pixel brightens with the log of how many eigenvalues have landed in it, so
 * the picture develops out of the dark. It holds, fades, and a new family, size and palette
 * take its place. The bottom fades into the ground, where the text sits. Plain canvas 2D, run
 * only while the hero is on screen; with reduced motion, one picture is drawn once and kept.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { matrix, random, randomFamily, sample, type Family } from '@/lib/bohemian';

const BUILD = 9000; // ms spent sampling a picture
const HOLD = 7000; // … then shown, still
const FADE = 2500; // … then faded out
const BUDGET = 4; // ms of sampling per frame
const PILOT = 300; // matrices sampled up front to frame the picture
const SATURATE = 40; // eigenvalues in one pixel for full brightness
const MAX_N = 32;

// dark → bright, as RGB; the first is the site's sunset accent (--accent)
const PALETTES = [
  [[110, 18, 38], [251, 126, 86], [255, 228, 204]],
  [[24, 58, 66], [124, 184, 174], [226, 246, 240]],
  [[90, 30, 70], [214, 120, 150], [255, 226, 214]],
  [[48, 50, 58], [168, 170, 182], [246, 246, 250]],
];

/** RGBA for each count 0..SATURATE: log brightness, carried through the palette and into alpha. */
function toneMap(stops: number[][]) {
  const table = new Uint8ClampedArray((SATURATE + 1) * 4);
  for (let c = 1; c <= SATURATE; c++) {
    const b = Math.log1p(c) / Math.log1p(SATURATE);
    const at = b * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(at));
    const f = at - i;
    for (let k = 0; k < 3; k++) table[c * 4 + k] = stops[i][k] + (stops[i + 1][k] - stops[i][k]) * f;
    table[c * 4 + 3] = 255 * Math.pow(b, 0.8);
  }
  return table;
}

const quantile = (sorted: number[], q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))] ?? 0;

export default function BohemianHero({ className = '', children }: { className?: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = section.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rand = random((Math.random() * 2 ** 32) >>> 0);
    const m = matrix(MAX_N);
    const re = new Float64Array(MAX_N);
    const im = new Float64Array(MAX_N);

    // the current picture
    let family: Family;
    let w = 0, h = 0;
    let counts = new Uint16Array(0);
    let image: ImageData | null = null;
    let tone = toneMap(PALETTES[0]);
    let ox = 0, oy = 0, mid = 0, scale = 1; // the complex plane → canvas pixels
    let phase: 'build' | 'hold' | 'fade' = 'build';
    let age = 0; // ms of this picture, counted only while it's running

    // the dirty rectangle since the last flush
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1;

    const plot = (found: number) => {
      for (let i = 0; i < found; i++) {
        // real eigenvalues pile up on the axis in a hard line: leave them out
        if (im[i] === 0) continue;
        const x = (ox + (re[i] - mid) * scale) | 0;
        const y = (oy - im[i] * scale) | 0;
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const p = y * w + x;
        const c = counts[p];
        if (c >= SATURATE) continue;
        counts[p] = c + 1;
        const data = image!.data;
        data[p * 4] = tone[(c + 1) * 4];
        data[p * 4 + 1] = tone[(c + 1) * 4 + 1];
        data[p * 4 + 2] = tone[(c + 1) * 4 + 2];
        data[p * 4 + 3] = tone[(c + 1) * 4 + 3];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    };

    const flush = () => {
      if (x1 < 0) return;
      ctx.putImageData(image!, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
      x0 = y0 = Infinity;
      x1 = y1 = -1;
    };

    const start = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (canvas.width !== w || canvas.height !== h || !image) {
        canvas.width = w;
        canvas.height = h;
        counts = new Uint16Array(w * h);
        image = ctx.createImageData(Math.max(w, 1), Math.max(h, 1));
      } else {
        counts.fill(0);
        image.data.fill(0);
        ctx.clearRect(0, 0, w, h);
      }
      family = randomFamily(rand);
      tone = toneMap(PALETTES[(rand() * PALETTES.length) | 0]);

      // frame the picture from a pilot sample of the plotted (non-real) eigenvalues: the central
      // 98% of their real parts, and 99% of their imaginary ones (the spectrum of a real matrix
      // is symmetric about the real axis)
      const reals: number[] = [];
      const imags: number[] = [];
      const pilot: number[] = [];
      for (let k = 0; k < PILOT; k++) {
        const found = sample(family, m, rand, re, im);
        for (let i = 0; i < found; i++) {
          if (im[i] !== 0) { reals.push(re[i]); imags.push(Math.abs(im[i])); pilot.push(re[i], im[i]); }
        }
      }
      reals.sort((a, b) => a - b);
      imags.sort((a, b) => a - b);
      const lo = quantile(reals, 0.01), hi = quantile(reals, 0.99);
      const spanRe = Math.max(hi - lo, 1e-3) * 1.08;
      const spanIm = Math.max(2 * quantile(imags, 0.99), spanRe * 0.2) * 1.08;
      mid = (lo + hi) / 2;
      // beside the text on wide screens, above it on narrow ones
      const wide = w >= 768;
      ox = w * (wide ? 0.64 : 0.5);
      oy = h * (wide ? 0.44 : 0.36);
      scale = Math.min((wide ? 0.62 : 0.92) * w / spanRe, (wide ? 0.72 : 0.5) * h / spanIm);

      for (let i = 0; i < pilot.length; i += 2) { re[0] = pilot[i]; im[0] = pilot[i + 1]; plot(1); }
      flush();
      phase = 'build';
      age = 0;
      canvas.style.transition = 'none';
      canvas.style.opacity = '1';
    };

    const build = (budget: number) => {
      const end = performance.now() + budget;
      do for (let k = 0; k < 16; k++) plot(sample(family, m, rand, re, im));
      while (performance.now() < end);
      flush();
    };

    let visible = true;
    let frame = 0;
    let last = 0;
    let stale = true; // the canvas was resized: start over

    const tick = (now: number) => {
      frame = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(now - last, 50) : 16;
      last = now;
      if (stale) { stale = false; start(); }

      if (still) {
        // reduced motion: build the whole picture hidden (in chunks, off the clock), show it, stop
        build(BUDGET * 3);
        age += BUDGET * 3;
        if (age < BUILD / 4) {
          canvas.style.opacity = '0';
          frame = requestAnimationFrame(tick);
        } else canvas.style.opacity = '1';
        return;
      }

      age += dt;
      if (phase === 'build') {
        build(BUDGET);
        if (age >= BUILD) phase = 'hold';
      } else if (phase === 'hold' && age >= BUILD + HOLD) {
        phase = 'fade';
        canvas.style.transition = `opacity ${FADE}ms ease`;
        canvas.style.opacity = '0';
      } else if (phase === 'fade' && age >= BUILD + HOLD + FADE) {
        start();
      }
      frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame) return;
      last = 0;
      frame = requestAnimationFrame(tick);
    };

    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); });
    seen.observe(root);
    const resized = new ResizeObserver(() => {
      if (canvas.clientWidth !== w || canvas.clientHeight !== h) { stale = true; wake(); }
    });
    resized.observe(canvas);
    document.addEventListener('visibilitychange', wake);
    wake();

    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      resized.disconnect();
      document.removeEventListener('visibilitychange', wake);
    };
  }, []);

  return (
    <section ref={section} className={`relative isolate overflow-hidden bg-[var(--ground)] ${className}`}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 -z-10 block h-full w-full opacity-0"
        // fade into the ground at the bottom, where the text sits, and a little under the menu bar
        style={{ maskImage: 'linear-gradient(to top, transparent 0%, black 45%, black 85%, rgb(0 0 0 / 0.5) 100%)' }}
      />
      {children}
    </section>
  );
}
