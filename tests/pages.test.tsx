import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

// WebGL is unavailable in jsdom; the 3D scene is covered by the build and in the browser.
vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid="moksha-hero" /> }));

import HomePage from '../components/HomePage';
import ProjectsPage from '../components/ProjectsPage';
import { getAllPosts } from '../lib/posts';

it('has no theme switch, and expands and closes the mobile menu', () => {
  render(<HomePage latest={null} />);
  expect(screen.queryByRole('button', { name: /light mode/ })).toBeNull();
  const menu = screen.getByRole('button', { name: 'Menu' });
  fireEvent.click(menu);
  expect(menu.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(screen.getByRole('navigation', { name: 'Main' }));
  expect(menu.getAttribute('aria-expanded')).toBe('false');
});

it('opens the home page with the introduction, then the newest post in full', () => {
  render(<HomePage latest={getAllPosts()[0]} />);
  expect(screen.getByRole('heading', { level: 1, name: 'Doyeon Kim' })).toBeTruthy();
  const title = screen.getByRole('heading', { level: 2, name: 'How math looks on this blog' });
  expect(title.querySelector('a')?.getAttribute('href')).toBe('/writing/how-math-looks');
  expect(document.querySelector('.prose .env-theorem')).toBeTruthy();
});

it('says so on the home page when nothing is published', () => {
  render(<HomePage latest={null} />);
  expect(screen.getByText(/Nothing published yet/)).toBeTruthy();
});

it('renders the moksha hero on /projects under a lightly blurred menu bar', () => {
  render(<ProjectsPage />);
  expect(screen.getByRole('heading', { level: 1, name: 'Projects' })).toBeTruthy();
  expect(screen.getByRole('main').contains(screen.getByTestId('moksha-hero'))).toBe(true);
  expect(screen.getByRole('banner').className).toContain('backdrop-blur');
});
