import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import SiteNav from '../components/SiteNav';
import { GALLERY } from '../content/gallery';
import { ParallaxScroll } from '../components/ui/parallax-scroll';

it('links Projects, Writings and Gallery from the menu, in that order', () => {
  render(<SiteNav />);
  const links = screen.getAllByRole('link').filter((a) => a.closest('#main-navigation'));
  expect(links.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
    ['Projects', '/#projects'],
    ['Writings', '/writing'],
    ['Gallery', '/gallery'],
  ]);
});

it('gives every gallery picture a path, alt text and its pixel size', () => {
  for (const item of GALLERY) {
    expect(item.src.startsWith('/gallery/')).toBe(true);
    expect(item.alt.length).toBeGreaterThan(0);
    expect(item.width * item.height).toBeGreaterThan(0);
  }
});

it('opens a gallery picture large, and magnifies it', () => {
  render(<ParallaxScroll images={GALLERY} />);
  fireEvent.click(screen.getByRole('button', { name: `Enlarge: ${GALLERY[0].alt}` }));
  expect(screen.getByRole('dialog').getAttribute('aria-label')).toBe(GALLERY[0].alt);
  fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }));
  expect(screen.getByRole('button', { name: 'Zoom out' }).getAttribute('aria-pressed')).toBe('true');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).toBeNull();
});
