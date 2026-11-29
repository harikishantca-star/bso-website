/// <reference types="vitest" />
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// `--mode preview` builds a hash-routed copy with relative asset paths, so the
// site can be opened from any static host or file share without SPA fallback.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // `@/…` points at src, as in shadcn projects: `@/components/ui/j-shader`.
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  base: mode === 'preview' ? './' : '/',
  build: { outDir: mode === 'preview' ? 'dist-preview' : 'dist' },
  ssr: { noExternal: ['react-helmet-async'] },
  test: { environment: 'jsdom', globals: true, setupFiles: ['./src/test/setup.ts'] },
}));
