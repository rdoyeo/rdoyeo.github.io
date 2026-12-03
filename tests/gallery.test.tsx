import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import GalleryGrid from '../components/GalleryGrid';
import SiteNav from '../components/SiteNav';
import { GALLERY, type GallerySection } from '../content/gallery';

const section: GallerySection = {
  id: 'test',
  title: 'Test',
  empty: 'Nothing yet.',
  items: [
    { src: '/one.png', alt: 'First picture', width: 10, height: 10, title: 'One', date: 'Nov 2026', caption: 'The first.' },
    { src: '/two.png', alt: 'Second picture', width: 10, height: 20 },
  ],
};

it('links Gallery and Writing from the menu, and no longer About or Projects', () => {
  render(<SiteNav light={false} setLight={() => {}} />);
  expect(screen.getByRole('link', { name: 'Gallery' }).getAttribute('href')).toBe('/gallery');
  expect(screen.getByRole('link', { name: 'Writing' }).getAttribute('href')).toBe('/writing');
  expect(screen.queryByRole('link', { name: 'About' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Projects' })).toBeNull();
});

it('opens a picture, steps through the section, and hands focus back on close', () => {
  document.body.style.overflow = 'auto';
  render(<GalleryGrid section={section} />);
  const tile = screen.getByRole('button', { name: 'Open One' });
  fireEvent.click(tile);
  expect(screen.getByRole('dialog', { name: 'One' })).toBeTruthy();
  expect(screen.getByText('The first.')).toBeTruthy();
  expect(document.body.style.overflow).toBe('hidden');

  fireEvent.click(screen.getByRole('button', { name: 'Next picture' }));
  expect(screen.getByRole('dialog', { name: 'Second picture' })).toBeTruthy();
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(screen.getByRole('dialog', { name: 'One' })).toBeTruthy();
  fireEvent.keyDown(window, { key: 'ArrowLeft' });
  expect(screen.getByRole('dialog', { name: 'Second picture' })).toBeTruthy();

  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(document.activeElement).toBe(tile);
  expect(document.body.style.overflow).toBe('auto');
});

it('shows a placeholder for an empty section, and every listed picture has its size and alt text', () => {
  render(<GalleryGrid section={{ ...section, items: [] }} />);
  expect(screen.getByText('Nothing yet.')).toBeTruthy();
  for (const item of GALLERY.flatMap((s) => s.items)) {
    expect(item.alt.length).toBeGreaterThan(0);
    expect(item.width * item.height).toBeGreaterThan(0);
  }
});
