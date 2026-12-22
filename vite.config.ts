/// <reference types="vitest/config" />
import { configDefaults, defineConfig } from 'vitest/config'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { svelteTesting } from '@testing-library/svelte/vite'

// https://vite.dev/config/
const base = (process.env.VITE_BASE ?? '/').replace(/\/?$/, '/')

export default defineConfig(({ mode }) => ({
  base,
  plugins: [
    svelte(),
    svelteTesting(),
  ],
  preview: {
    // Lets `vite preview` answer on a hostname other than localhost (for
    // example when previewing from another machine). It does not affect the
    // static deploy; remove it if you only ever preview locally.
    allowedHosts: true,
  },
  // The tokenizer worker imports its tables lazily, which needs ES output.
  worker: { format: 'es' },
  build: {
    // The per-tokenizer data tables are intentionally large but lazy-loaded
    // (their own chunks, fetched on first use). The entry bundle is about
    // 208 kB (76 kB gzipped; measured 2026-12-08); the four-algorithms side
    // expedition is its own 64 kB chunk, fetched when its disclosure opens.
    // The biggest lazy chunk is LLaMA-3's baked vocab (~3.2 MB raw). Raise
    // the warning ceiling so these expected big data chunks don't trip the
    // alarm.
    chunkSizeWarningLimit: 3300,
    // The password-gated revision log is a second page built on its own
    // (`vite build --mode revisions`), so that it cannot move code out of the
    // essay's bundle into shared chunks. It adds to dist, never empties it.
    ...(mode === 'revisions' && {
      emptyOutDir: false,
      copyPublicDir: false,
      rollupOptions: { input: 'revisions/index.html' },
    }),
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    // Agent worktrees under .claude/ carry their own copy of every test.
    exclude: [...configDefaults.exclude, '.claude/**'],
    // First use of a tokenizer parses a multi-megabyte table; on a loaded
    // host or a small CI runner that alone can pass the 5 s default.
    testTimeout: 20_000,
  },
}))
