/* eslint-disable @next/next/no-img-element -- static export: next/image can't optimise here, and the sizes come from content/gallery.ts. */
"use client";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

import Lightbox from "@/components/Lightbox";

import { cn } from "@/lib/utils";

export type ParallaxImage = {
  src: string;
  /** what's in the picture, for screen readers */
  alt: string;
  /** the image's real pixel size, so it keeps its shape */
  width: number;
  height: number;
  /** shown under the picture in the large view; the alt text otherwise */
  title?: string;
};

/** columns for the gallery's width: one on phones, two on tablets, three wider */
function columnsFor(width: number) {
  return width < 560 ? 1 : width < 900 ? 2 : 3;
}

/** each column gets at least this many pictures; a short list repeats to fill them */
const PER_COLUMN = 4;

const DRIFT = 360;

/**
 * Lays the pictures out in columns, each going to the shortest column so far so the columns end
 * level whatever the pictures' shapes. Repeats after the first round are hidden from screen readers.
 */
function layout(images: ParallaxImage[], columns: number) {
  const cols: { image: ParallaxImage; repeat: boolean; key: number }[][] = Array.from({ length: columns }, () => []);
  const heights = new Array(columns).fill(0);
  const count = images.length && Math.max(images.length, columns * PER_COLUMN);
  for (let i = 0; i < count; i++) {
    const image = images[i % images.length];
    const shortest = heights.indexOf(Math.min(...heights));
    cols[shortest].push({ image, repeat: i >= images.length, key: i });
    heights[shortest] += image.height / image.width;
  }
  return cols;
}

function Column({ items, y, onOpen }: { items: ReturnType<typeof layout>[number]; y: MotionValue<number>; onOpen: (key: number) => void }) {
  return (
    <motion.div style={{ y }} className="flex flex-col gap-10">
      {items.map(({ image, repeat, key }) => (
        // repeats stay clickable but out of the tab order and hidden from screen readers
        <button
          key={key}
          type="button"
          onClick={() => onOpen(key)}
          aria-label={repeat ? undefined : `Enlarge: ${image.alt}`}
          aria-hidden={repeat || undefined}
          tabIndex={repeat ? -1 : undefined}
          className="group block cursor-zoom-in overflow-hidden rounded-lg border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
        >
          <img
            src={image.src}
            alt=""
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            className="!m-0 block h-auto w-full !p-0 transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        </button>
      ))}
    </motion.div>
  );
}

export const ParallaxScroll = ({ images, className }: { images: ParallaxImage[]; className?: string }) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(3);
  // the picture shown large (an index into `images`), or -1
  const [open, setOpen] = useState(-1);
  const lastFocus = useRef<HTMLElement | null>(null);
  const show = (key: number) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(key % images.length);
  };
  const close = useCallback(() => {
    setOpen(-1);
    lastFocus.current?.focus();
  }, []);
  // scrolls with the page: 0 until the grid's top reaches the top of the window, so the columns
  // start level, then 1 as its bottom leaves
  const { scrollYProgress } = useScroll({ target: gridRef, offset: ["start start", "end start"] });

  // neighbouring columns drift opposite ways, by up to DRIFT px
  const up = useTransform(scrollYProgress, [0, 1], [0, -DRIFT]);
  const down = useTransform(scrollYProgress, [0, 1], [0, DRIFT]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setColumns(columnsFor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cols = layout(images, columns);

  return (
    <div className={cn("relative w-full", className)} ref={gridRef}>
      {/* the bottom padding leaves room for the column that drifts down, so it never reaches the footer */}
      <div
        className="mx-auto grid max-w-5xl items-start gap-10 pt-10"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, paddingBottom: DRIFT }}
      >
        {cols.map((items, i) => (
          <Column key={i} items={items} y={i % 2 ? down : up} onOpen={show} />
        ))}
      </div>
      {open >= 0 && (
        <Lightbox
          shots={images.map(({ src, alt, title }) => ({ src, alt, caption: title ?? alt }))}
          index={open}
          onIndex={setOpen}
          onClose={close}
        />
      )}
    </div>
  );
};
