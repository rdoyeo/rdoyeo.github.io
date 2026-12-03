import { afterEach, beforeEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// no app router in jsdom: a router whose push does nothing (tests can mock next/navigation themselves)
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn(), back: vi.fn(), forward: vi.fn(), refresh: vi.fn() }),
}));
// next/font needs the Next compiler; any font is just empty class names here
vi.mock('next/font/google', () => ({ Sulphur_Point: () => ({ className: '', variable: '', style: {} }) }));

beforeEach(() => Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn(() => ({ matches: false })),
}));
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverMock);
vi.stubGlobal('PointerEvent', MouseEvent);
afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

// jsdom does not implement the browser's native dialog methods.
Object.defineProperties(HTMLDialogElement.prototype, {
  showModal: { configurable: true, writable: true, value: function (this: HTMLDialogElement) { this.open = true; } },
  close: { configurable: true, writable: true, value: function (this: HTMLDialogElement) { this.open = false; } },
});

beforeEach(() => {
  localStorage.clear();
  document.documentElement.dataset.theme = 'dark';
  document.documentElement.style.colorScheme = 'dark';
});
