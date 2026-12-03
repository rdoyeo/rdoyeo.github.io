'use client';

/**
 * Wraps a post body so every image in it can be clicked to open a large view,
 * with previous / next between the post's images (same behaviour as the About page photos).
 * Works on the server-rendered Markdown: it finds the images after the page loads.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent, ReactNode } from 'react';
import Lightbox, { type Shot } from './Lightbox';

export default function ZoomableArticle({ className, ko, children }: { className?: string; ko?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const [shots, setShots] = useState<Shot[]>([]);
  const [open, setOpen] = useState(-1);

  // find the images and make each one a keyboard-reachable zoom target
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const imgs = Array.from(root.querySelectorAll<HTMLImageElement>('img'));
    imgs.forEach((img, i) => {
      img.dataset.zoom = String(i);
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `${ko ? '크게 보기' : 'Enlarge'}: ${img.alt || (ko ? '이미지' : 'image')}`);
    });
  }, [children, ko]);

  const show = useCallback((i: number) => {
    const imgs = Array.from(ref.current?.querySelectorAll<HTMLImageElement>('img') ?? []);
    setShots(imgs.map((img) => ({ src: img.currentSrc || img.src, alt: img.alt,
      caption: img.closest('figure')?.querySelector('figcaption')?.textContent ?? img.alt })));
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(i);
  }, []);
  const close = useCallback(() => {
    setOpen(-1);
    lastFocus.current?.focus();
  }, []);

  const onClick = (e: ReactMouseEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLImageElement>('img[data-zoom]');
    if (t) show(Number(t.dataset.zoom));
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    const t = (e.target as HTMLElement).closest<HTMLImageElement>('img[data-zoom]');
    if (t && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      show(Number(t.dataset.zoom));
    }
  };

  return (
    <>
      <article ref={ref} className={className} onClick={onClick} onKeyDown={onKeyDown}>
        {children}
      </article>

      {open >= 0 && <Lightbox shots={shots} index={open} onIndex={setOpen} onClose={close} ko={ko} />}
    </>
  );
}
