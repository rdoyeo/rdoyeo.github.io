import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import SiteNav from '../components/SiteNav';
import SiteFooter from '../components/SiteFooter';

afterEach(() => vi.unstubAllGlobals());

it('copies the email from the menu bar Contact button and the footer Email link', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
  vi.stubGlobal('isSecureContext', true);
  render(<><SiteNav /><SiteFooter /></>);
  expect(screen.queryByRole('link', { name: /say hello/i })).toBeNull();

  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Contact' })); });
  expect(writeText).toHaveBeenLastCalledWith('doyeonxxxx@gmail.com');
  expect(screen.getByRole('button', { name: /Email copied/ })).toBeTruthy();

  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'EMAIL' })); });
  expect(writeText).toHaveBeenCalledTimes(2);
  expect(screen.getAllByRole('status').some((s) => s.textContent === 'Copied doyeonxxxx@gmail.com')).toBe(true);
});

it('falls back to copying a selection without the Clipboard API, and shows the address if that fails too', async () => {
  vi.stubGlobal('isSecureContext', false); // e.g. the dev server opened over a LAN address
  const execCommand = vi.fn().mockReturnValue(true);
  Object.defineProperty(document, 'execCommand', { configurable: true, value: execCommand });
  render(<SiteNav />);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Contact' })); });
  expect(execCommand).toHaveBeenCalledWith('copy');
  expect(screen.getByRole('button', { name: /Email copied/ })).toBeTruthy();

  execCommand.mockReturnValue(false);
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Email copied/ })); });
  expect(screen.getByRole('button', { name: /doyeonxxxx@gmail\.com/ })).toBeTruthy();
});
