'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import PawLogo from './PawLogo';
import ReadingPaws from './ReadingPaws';
import SiteSearch from './SiteSearch';
import CopyEmail from './CopyEmail';
import ThemeToggle from './ThemeToggle';
import { followHeroLink } from '@/lib/hero-link';
import { useState } from 'react';
import type { CSSProperties } from 'react';
const LABEL = 'font-mono text-[12px] leading-4 font-medium tracking-[0.08em] uppercase';
const NAV = [
  // the 3D project scroll (components/ProjectsPage)
  { href: '/projects', label: 'Projects' },
  { href: '/writing', label: 'Writings' },
  // the gallery is hidden for now (app/_gallery)
  // { href: '/gallery', label: 'Gallery' },
];

// the transparent and glass navs sit on the always-dark hero theme, so they keep dark-theme colours
const DARK_VARS = {
  '--ground': '#0a0c0b', '--raised': '#1a1e1b', '--line': '#272c28',
  '--ink': '#e9ede8', '--muted': '#949b95', '--accent': '#fb7e56',
} as CSSProperties;

/**
 * `transparent`: floats over the page's top (the home hero, the projects page's 3D scene), lightly blurred.
 * `glass`: sticky and translucent, for pages in the hero's theme (Writing, Gallery).
 */
export default function SiteNav({ progress = false, transparent = false, glass = false }: { progress?: boolean; transparent?: boolean; glass?: boolean }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const focusRing = 'focus-visible:outline-2 focus-visible:outline-[var(--accent)] focus-visible:outline-offset-[-5px]';
  return (
      <header
        style={transparent || glass ? DARK_VARS : undefined}
        className={[
          // site-header: on phone widths (collapsed or open) it turns solid black; see globals.css
          'site-header top-0 z-20 flex-none border-b border-[var(--line)]',
          glass ? 'sticky bg-black/70 backdrop-blur-md'
            : !transparent ? 'sticky bg-[var(--ground)]'
            // a light blur, so the menu reads over the home page's halftone
            : 'absolute inset-x-0 bg-black/15 backdrop-blur-[6px]',
        ].join(' ')}
      >
        <div className="flex min-h-14 flex-wrap items-stretch">
          <Link
            href="/"
            aria-label="Doyeon, home"
            // already home, the link changes no page (and Next leaves the scroll alone): back up to the hero
            onClick={(e) => {
              if (pathname !== '/') return;
              e.preventDefault();
              closeMenu();
              if (location.hash) history.replaceState(null, '', '/');
              window.scrollTo({ top: 0 });
            }}
            className={`flex min-h-14 items-center border-r border-[var(--line)] px-[clamp(16px,2.4cqw,32px)] no-underline @max-[700px]:min-h-12 ${focusRing}`}
          >
            <PawLogo dark className="size-9 @max-[700px]:size-8" />
          </Link>

          <nav
            id="main-navigation"
            aria-label="Main"
            onClick={closeMenu}
            className={[
              LABEL,
              'flex flex-auto items-center gap-x-7 gap-y-2 px-[clamp(16px,2cqw,28px)]',
              menuOpen
                ? '@max-[700px]:order-3 @max-[700px]:w-full @max-[700px]:flex-col @max-[700px]:items-stretch @max-[700px]:gap-0 @max-[700px]:border-t @max-[700px]:border-[var(--line)] @max-[700px]:px-4 @max-[700px]:py-1'
                : '@max-[700px]:hidden',
            ].join(' ')}
          >
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => { if (followHeroLink(item.href, pathname)) e.preventDefault(); }}
                aria-current={pathname === item.href || pathname?.startsWith(`${item.href}/`) ? 'page' : undefined}
                className={[
                  'inline-flex min-h-11 items-center text-[var(--muted)] no-underline transition-colors hover:text-[var(--ink)] aria-[current=page]:text-[var(--ink)]',
                  'focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--accent)]',
                  '@max-[700px]:min-h-[52px] @max-[700px]:border-b @max-[700px]:border-[var(--line)] @max-[700px]:last:border-b-0',
                ].join(' ')}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <SiteSearch
            className={`ml-auto flex min-h-14 cursor-pointer items-center justify-center border-l border-[var(--line)] bg-transparent px-[clamp(16px,2cqw,28px)] text-[var(--muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--ink)] @max-[700px]:min-h-12 @max-[700px]:w-12 @max-[700px]:px-0 ${focusRing}`}
          />

          <ThemeToggle
            className={`flex min-h-14 cursor-pointer items-center justify-center border-l border-[var(--line)] bg-transparent px-[clamp(16px,2cqw,28px)] text-[var(--muted)] transition-colors hover:bg-[var(--raised)] hover:text-[var(--ink)] @max-[700px]:min-h-12 @max-[700px]:w-12 @max-[700px]:px-0 ${focusRing}`}
          />

          <button
            type="button"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            onClick={() => setMenuOpen((v) => !v)}
            className={`hidden w-12 cursor-pointer items-center justify-center border-l border-[var(--line)] bg-transparent p-0 text-[var(--ink)] @max-[700px]:flex @max-[700px]:min-h-12 ${focusRing}`}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={menuOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} />
            </svg>
          </button>

          <CopyEmail
            copied="Email copied"
            onCopied={closeMenu}
            className={[
              LABEL,
              'doyeon-cta relative z-[1] flex min-h-14 min-w-[clamp(120px,12cqw,150px)] cursor-pointer items-center justify-center border-0 bg-[var(--ink)] px-[clamp(20px,2.4cqw,36px)] text-[var(--ground)]',
              'focus-visible:outline-2 focus-visible:outline-offset-[-5px] focus-visible:outline-[var(--ground)]',
              menuOpen ? '@max-[700px]:order-4 @max-[700px]:min-h-12 @max-[700px]:w-full' : '@max-[700px]:hidden',
            ].join(' ')}
          >
            Contact
          </CopyEmail>
        </div>
        {progress && <ReadingPaws />}
      </header>
  );
}
