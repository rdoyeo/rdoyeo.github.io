'use client';

/**
 * The menu bar's search: a button (or ⌘K / Ctrl+K, or /) that opens a dialog searching posts
 * in both languages and projects, in translucent glass (dark, or light in light mode: see .site-search in globals.css). The index is /search.json, built from
 * the content at build time (lib/search.ts) and fetched the first time the dialog opens.
 * ↑ ↓ move between results, Enter opens one, Escape closes.
 */

import { useRouter, usePathname } from 'next/navigation';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';
import { followHeroLink } from '@/lib/hero-link';
import type { SearchEntry } from '@/lib/search';

const MAX = 8;

/** every word of the query must appear somewhere; title hits rank first, then earlier ones */
export function search(entries: SearchEntry[], query: string): SearchEntry[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const scored: { e: SearchEntry; score: number }[] = [];
  for (const e of entries) {
    const title = e.title.toLowerCase();
    const all = `${title} ${e.detail.toLowerCase()} ${e.text.toLowerCase()}`;
    if (!words.every((w) => all.includes(w))) continue;
    let score = 0;
    for (const w of words) {
      if (title.startsWith(w)) score += 3;
      else if (title.includes(w)) score += 2;
      else if (e.detail.toLowerCase().includes(w)) score += 1;
    }
    scored.push({ e, score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, MAX).map((s) => s.e);
}

/** a short piece of the text around the first word found, for results matched in the body */
function excerpt(e: SearchEntry, query: string) {
  const word = query.toLowerCase().split(/\s+/).find((w) => w && !e.title.toLowerCase().includes(w));
  if (!word) return '';
  const at = e.text.toLowerCase().indexOf(word);
  if (at < 0) return '';
  const start = Math.max(0, at - 40);
  return `${start > 0 ? '…' : ''}${e.text.slice(start, at + word.length + 60).trim()}…`;
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </svg>
  );
}

export default function SiteSearch({ className }: { className?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const listId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => search(entries ?? [], query), [entries, query]);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);

  // ⌘K / Ctrl+K anywhere, or / when not typing in a field
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea, select, [contenteditable="true"]');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey)) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    inputRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!entries) {
      fetch('/search.json')
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
        .then((data: SearchEntry[]) => setEntries(data))
        .catch(() => setFailed(true));
    }
    return () => {
      dialog?.close();
      document.body.style.overflow = overflow;
    };
  }, [open, entries]);

  const go = (e: SearchEntry) => {
    setOpen(false);
    setQuery('');
    if (!followHeroLink(e.href, pathname)) router.push(e.href);
  };

  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' && results.length) { e.preventDefault(); setActive((i) => (i + 1) % results.length); }
    else if (e.key === 'ArrowUp' && results.length) { e.preventDefault(); setActive((i) => (i - 1 + results.length) % results.length); }
    else if (e.key === 'Enter' && results[active]) { e.preventDefault(); go(results[active]); }
  };

  const status = failed
    ? 'Search isn’t available right now.'
    : !entries ? 'Loading…'
    : !query.trim() ? 'Search writing and projects.'
    : results.length ? `${results.length} result${results.length > 1 ? 's' : ''}` : `Nothing found for “${query.trim()}”.`;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-label="Search"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K /"
        onClick={() => setOpen(true)}
        className={className}
      >
        <SearchIcon />
      </button>

      {open && (
        <dialog
          ref={dialogRef}
          aria-label="Search the site"
          onCancel={(e) => { e.preventDefault(); close(); }}
          className="site-search fixed inset-0 z-50 m-0 box-border flex h-dvh max-h-none w-full max-w-none items-start justify-center border-0 bg-transparent p-[clamp(12px,4vw,48px)] pt-[clamp(56px,12vh,140px)] font-serif text-[var(--search-ink)]"
        >
          <button
            type="button"
            aria-label="Close search"
            tabIndex={-1}
            onClick={close}
            className="absolute inset-0 h-full w-full cursor-default border-0 bg-[var(--search-scrim)] p-0 backdrop-blur-[2px]"
          />
          <div className="relative flex max-h-full w-[min(640px,100%)] flex-col overflow-hidden rounded-xl border border-[var(--search-line)] bg-[var(--search-glass)] shadow-[var(--search-shadow)] backdrop-blur-xl backdrop-saturate-150">
            <div className="flex items-center gap-3 border-b border-[var(--search-line)] px-4 text-[var(--search-muted)]">
              <SearchIcon />
              <input
                ref={inputRef}
                type="search"
                role="combobox"
                aria-label="Search"
                aria-expanded={results.length > 0}
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                aria-autocomplete="list"
                placeholder="Search…"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => { setQuery(e.target.value); setActive(0); }}
                onKeyDown={onKeyDown}
                className="min-h-14 min-w-0 flex-auto border-0 bg-transparent p-0 font-[inherit] text-[19px] text-[var(--search-ink)] placeholder:text-[var(--search-faint)] focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              <kbd className="hidden rounded border border-[var(--search-line)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--search-muted)] sm:inline">esc</kbd>
            </div>

            <ul id={listId} role="listbox" aria-label="Results" className="m-0 flex list-none flex-col overflow-y-auto p-2 empty:hidden">
              {results.map((r, i) => {
                const more = excerpt(r, query);
                return (
                  <li
                    key={`${r.href}-${r.title}`}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={i === active}
                    lang={r.lang}
                    onMouseMove={() => setActive(i)}
                    onClick={() => go(r)}
                    className="group flex cursor-pointer items-baseline gap-4 rounded-lg px-3 py-2.5 aria-selected:bg-[var(--search-hover)]"
                  >
                    <span className="w-[64px] flex-none font-mono text-[11px] tracking-[0.08em] text-[var(--search-muted)] uppercase">{r.kind}</span>
                    <span className="flex min-w-0 flex-auto flex-col gap-0.5">
                      <span className="truncate text-[18px] text-[var(--search-ink)] group-aria-selected:text-[var(--search-accent)]">{r.title}</span>
                      <span className="truncate text-[14px] text-[var(--search-muted)]">{more || r.detail}</span>
                    </span>
                    <span aria-hidden="true" className="flex-none text-[var(--search-muted)] opacity-0 group-aria-selected:opacity-100">↵</span>
                  </li>
                );
              })}
            </ul>

            <p role="status" className="m-0 border-t border-[var(--search-line)] px-4 py-2.5 text-[13px] text-[var(--search-muted)]">
              {status}
              <span className="float-right hidden font-mono text-[11px] tracking-[0.06em] sm:inline" aria-hidden="true">↑↓ move · ↵ open</span>
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
