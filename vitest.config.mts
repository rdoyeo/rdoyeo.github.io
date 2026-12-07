import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  oxc: { jsx: { runtime: 'automatic' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    // posts come from sample files, not the real ones in content/posts
    env: { POSTS_DIR: fileURLToPath(new URL('tests/fixtures/posts', import.meta.url)) },
  },
});
