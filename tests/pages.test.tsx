import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

// WebGL is unavailable in jsdom; the hero is covered by the build and in the browser.
vi.mock('next/dynamic', () => ({ default: () => () => <div data-testid="moksha-hero" /> }));

import HomePage from '../components/HomePage';

it('has no theme switch, and expands and closes the mobile menu', () => {
  render(<HomePage />);
  expect(screen.queryByRole('button', { name: /light mode/ })).toBeNull();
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
