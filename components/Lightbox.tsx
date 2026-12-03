/* eslint-disable @next/next/no-img-element -- shows images whose URLs and sizes come from content. */
'use client';

/**
 * A large view of one image out of a list, over the page: previous / next (buttons or arrow keys),
 * and a magnifier — click the picture, or press the zoom button or Z, to see it at 2.5×, then move
 * the pointer to look around. Escape or the backdrop closes it. Used by post images and the gallery.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent as ReactMouseEvent } from 'react';

export type Shot = { src: string; alt: string; caption: string };

const MONO = 'font-mono';
const BTN =
  'inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[var(--line-strong)] bg-[var(--surface)] p-0 text-[var(--ink)] transition-colors hover:border-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--green-text)]';
const ZOOM = 2.5;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Lightbox({ shots, index, onIndex, onClose, ko }: {
  shots: Shot[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
  ko?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [zoomed, setZoomed] = useState(false);
  // where the magnifier looks, as percentages of the picture
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const n = shots.length;
  const go = useCallback((step: number) => { setZoomed(false); onIndex((index + step + n) % n); }, [index, n, onIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight' && n > 1) go(1);
      else if (e.key === 'ArrowLeft' && n > 1) go(-1);
      else if (e.key === 'z' || e.key === 'Z') { setOrigin({ x: 50, y: 50 }); setZoomed((z) => !z); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [n, go, onClose]);

  const aim = (e: ReactMouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  const shot = shots[index];
  if (!shot) return null;
  const zoomLabel = zoomed ? (ko ? '축소' : 'Zoom out') : (ko ? '확대' : 'Zoom in');

  return (
    <dialog ref={dialogRef} onCancel={(event) => { event.preventDefault(); onClose(); }} aria-label={shot.alt || shot.caption} className="fixed inset-0 z-50 m-0 box-border flex h-dvh max-h-none w-full max-w-none items-center justify-center border-0 bg-transparent p-[clamp(16px,4vw,48px)] text-[var(--ink)]">
      <button
        type="button"
        aria-label={ko ? '닫기' : 'Close image'}
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-zoom-out border-0 bg-[color-mix(in_srgb,var(--ground)_88%,transparent)] p-0 backdrop-blur-md"
      />
      <figure className="relative m-0 flex max-h-full w-[min(1200px,100%)] flex-col gap-3.5">
        <div
          className={`zoom-frame relative box-border flex h-[calc(100dvh-160px)] w-full items-center justify-center overflow-hidden rounded-[10px] ${zoomed ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
          onClick={(e) => { aim(e); setZoomed((z) => !z); }}
          onPointerMove={(e) => { if (zoomed) aim(e); }}
        >
          <img
            src={shot.src}
            alt={shot.alt}
            draggable={false}
            className="h-full w-full object-contain transition-transform duration-200 ease-out select-none motion-reduce:transition-none"
            style={{ transform: zoomed ? `scale(${ZOOM})` : undefined, transformOrigin: `${origin.x}% ${origin.y}%` }}
          />
        </div>
        <figcaption className={`${MONO} flex items-center justify-between gap-3 text-[12px] font-medium tracking-[0.08em] text-[var(--ink)] uppercase`}>
          <span>
            {shot.caption}
            {n > 1 ? ` · ${index + 1} / ${n}` : ''}
          </span>
          <span className="flex gap-2">
            <button type="button" className={BTN} aria-label={zoomLabel} aria-pressed={zoomed} onClick={() => { setOrigin({ x: 50, y: 50 }); setZoomed((z) => !z); }}>
              <Icon d={zoomed ? 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11h6' : 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4M8 11h6M11 8v6'} />
            </button>
            {n > 1 && (
              <>
                <button type="button" className={BTN} aria-label={ko ? '이전' : 'Previous image'} onClick={() => go(-1)}>
                  <Icon d="M15 6l-6 6 6 6" />
                </button>
                <button type="button" className={BTN} aria-label={ko ? '다음' : 'Next image'} onClick={() => go(1)}>
                  <Icon d="M9 6l6 6-6 6" />
                </button>
              </>
            )}
            <button ref={closeRef} type="button" className={BTN} aria-label={ko ? '닫기' : 'Close image'} onClick={onClose}>
              <Icon d="M6 6l12 12M18 6L6 18" />
            </button>
          </span>
        </figcaption>
      </figure>
    </dialog>
  );
}
