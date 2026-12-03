/**
 * Links into the home page's hero: /#projects (the first project) and /#project-<n>.
 * MokshaHero scrolls to them on arrival and on hashchange.
 */

/** the hero section a hash points at, or null */
export function heroOffset(hash: string): number | null {
  if (hash === '#projects') return 1;
  const n = /^#project-(\d+)$/.exec(hash);
  return n ? Number(n[1]) : null;
}

/**
 * Already on the home page, following such a link changes no page; this sets the hash and tells
 * the hero to scroll (again, if the hash was already there). Returns whether it handled the link.
 */
export function followHeroLink(href: string, pathname: string | null): boolean {
  if (pathname !== '/' || !href.startsWith('/#')) return false;
  history.replaceState(null, '', href);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  return true;
}
