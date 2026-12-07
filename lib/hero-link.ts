/**
 * Links into the projects page's 3D scroll: /projects#projects (the first project) and
 * /projects#project-<n>. The projects start at section 0.
 * MokshaHero scrolls to them on arrival and on hashchange.
 */

/** where the 3D project scroll lives */
export const PAGE = '/projects';

/** the hero section the first project sits at */
export const FIRST_PROJECT = 0;

/** the hero section a hash points at, or null */
export function heroOffset(hash: string): number | null {
  if (hash === '#projects') return FIRST_PROJECT;
  const n = /^#project-(\d+)$/.exec(hash);
  return n ? Number(n[1]) + FIRST_PROJECT - 1 : null;
}

/**
 * Already on the projects page, following such a link changes no page; this sets the hash and tells
 * the hero to scroll (again, if the hash was already there). Returns whether it handled the link.
 */
export function followHeroLink(href: string, pathname: string | null): boolean {
  if (pathname?.replace(/\/$/, '') !== PAGE || !href.startsWith(`${PAGE}#`)) return false;
  history.replaceState(null, '', href);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  return true;
}
