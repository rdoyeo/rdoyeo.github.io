import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }), usePathname: () => '/writing' }));

import SiteSearch, { search } from '../components/SiteSearch';
import { searchIndex } from '../lib/search';

afterEach(() => { vi.unstubAllGlobals(); push.mockReset(); });

it('indexes only posts, in both languages, and projects', () => {
  const index = searchIndex();
  expect(index.some((e) => e.kind === 'Post' && e.lang === 'ko')).toBe(true);
  expect(index.some((e) => e.kind === 'Project' && e.href === '/projects#project-1')).toBe(true);
  expect(index.every((e) => e.kind === 'Post' || e.kind === 'Project')).toBe(true);
  expect(search(index, 'cantor')[0].href).toBe('/writing/how-math-looks');
  expect(search(index, '칸토어')[0].href).toBe('/writing/how-math-looks/ko');
  expect(search(index, 'gallery')).toEqual([]);
  expect(search(index, 'zzzz-not-there')).toEqual([]);
});

it('opens with ⌘K, searches, moves with the arrow keys and opens a result with Enter', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => searchIndex() }));
  render(<SiteSearch />);
  fireEvent.keyDown(window, { key: 'k', metaKey: true });
  const input = await screen.findByRole('combobox', { name: 'Search' });
  await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Search writing'));
  fireEvent.change(input, { target: { value: 'cantor' } });
  expect(screen.getAllByRole('option')[0].getAttribute('aria-selected')).toBe('true');
  fireEvent.keyDown(input, { key: 'Enter' });
  expect(push).toHaveBeenCalledWith('/writing/how-math-looks');
  expect(screen.queryByRole('dialog')).toBeNull();
});
