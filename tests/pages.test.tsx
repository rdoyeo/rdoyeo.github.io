import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

// WebGL is unavailable in jsdom; the hero is covered by the build and in the browser.
vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid="moksha-hero" /> }));

import HomePage from '../components/HomePage';

it('toggles theme and expands and closes the mobile menu', () => {
  const { container } = render(<HomePage />);
  expect(container.firstElementChild?.getAttribute('data-theme')).toBe('dark');
  fireEvent.click(screen.getByRole('button', { name: 'Switch between dark and light mode' }));
  expect(container.firstElementChild?.getAttribute('data-theme')).toBe('light');
  const menu = screen.getByRole('button', { name: 'Menu' });
  fireEvent.click(menu);
  expect(menu.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(screen.getByRole('navigation', { name: 'Main' }));
  expect(menu.getAttribute('aria-expanded')).toBe('false');
});

it('renders the moksha hero under a transparent menu bar', () => {
  render(<HomePage />);
  expect(screen.getByRole('heading', { level: 1, name: 'Doyeon' })).toBeTruthy();
  expect(screen.getByRole('main').contains(screen.getByTestId('moksha-hero'))).toBe(true);
  expect(screen.getByRole('banner').className).toContain('bg-transparent');
});
