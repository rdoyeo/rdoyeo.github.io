'use client';

/**
 * One gallery section: a masonry of pictures; clicking one opens it large, with arrows (and
 * the arrow keys) to move through the section, Escape to close, and focus handed back after.
 */

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { GallerySection } from '@/content/gallery';

const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--teal)]';
const ICON_BUTTON = `inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[var(--line-strong)] bg-transparent p-0 text-[var(--ink)] transition-colors hover:border-[var(--teal)] hover:text-[var(--teal)] ${FOCUS}`;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function GalleryGrid({ section }: { section: GallerySection }) {
  const { items } = section;
  const [open, setOpen] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const n = items.length;

  const close = useCallback(() => {
    setOpen(-1);
    opener.current?.focus();
  }, []);
  const next = useCallback(() => setOpen((i) => (i + 1) % n), [n]);
  const prev = useCallback(() => setOpen((i) => (i - 1 + n) % n), [n]);

  // modal, keyboard and scroll lock while a picture is open
  const isOpen = open >= 0;
  useEffect(() => {
    if (!isOpen) return;
    const element = dialog.current;
    element?.showModal();
    closeButton.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [isOpen, next, prev]);

  if (n === 0) {
    return (
      <p className="m-0 rounded-xl border border-dashed border-[var(--line-strong)] px-6 py-12 text-center">{section.empty}</p>
    );
  }

  const shown = isOpen ? items[open] : null;
  return (
    <>
      <ul className="m-0 list-none columns-3 gap-5 p-0 @max-[900px]:columns-2 @max-[520px]:columns-1">
        {items.map((item, i) => (
          <li key={item.src} className="mb-5 break-inside-avoid">
            <button
              type="button"
              aria-label={`Open ${item.title ?? item.alt}`}
              onClick={(e) => { opener.current = e.currentTarget; setOpen(i); }}
              className={`gallery-tile group relative block w-full cursor-zoom-in overflow-hidden rounded-lg border border-[var(--image-border)] bg-[var(--surface)] p-0 transition-[border-color] hover:border-[var(--teal)] ${FOCUS}`}
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(max-width: 520px) 92vw, (max-width: 900px) 46vw, 300px"
                className="block h-auto w-full transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </button>
            {(item.title || item.date) && (
              <p className="m-0 mt-2.5 flex items-baseline justify-between gap-3">
                {item.title && <span className="text-[var(--ink)]">{item.title}</span>}
                {item.date && <span className="moksha-label">{item.date}</span>}
              </p>
            )}
          </li>
        ))}
      </ul>

      {shown && (
        <dialog
          ref={dialog}
          aria-label={shown.title ?? shown.alt}
          onClose={close}
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
          className="fixed inset-0 m-auto max-h-[94dvh] w-[min(96vw,1200px)] max-w-none overflow-hidden rounded-xl border border-[var(--line-strong)] bg-[var(--ground)] p-0 text-[var(--muted)] backdrop:bg-black/85 backdrop:backdrop-blur-sm"
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-4 py-3">
            <span className="moksha-label">{String(open + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
            <div className="flex gap-2">
              {n > 1 && <button type="button" aria-label="Previous picture" onClick={prev} className={ICON_BUTTON}><Icon d="M15 18l-6-6 6-6" /></button>}
              {n > 1 && <button type="button" aria-label="Next picture" onClick={next} className={ICON_BUTTON}><Icon d="M9 18l6-6-6-6" /></button>}
              <button ref={closeButton} type="button" aria-label="Close" onClick={close} className={ICON_BUTTON}><Icon d="M6 6l12 12M18 6L6 18" /></button>
            </div>
          </div>
          <div className="flex max-h-[72dvh] items-center justify-center bg-black">
            <Image
              key={shown.src}
              src={shown.src}
              alt={shown.alt}
              width={shown.width}
              height={shown.height}
              sizes="96vw"
              className="block h-auto max-h-[72dvh] w-auto max-w-full object-contain"
            />
          </div>
          {(shown.title || shown.date || shown.caption) && (
            <div className="flex flex-col gap-1 px-5 py-4">
              <p className="m-0 flex items-baseline justify-between gap-3">
                {shown.title && <span className="text-[20px] text-[var(--ink)]">{shown.title}</span>}
                {shown.date && <span className="moksha-label">{shown.date}</span>}
              </p>
              {shown.caption && <p className="m-0">{shown.caption}</p>}
            </div>
          )}
        </dialog>
      )}
    </>
  );
}
