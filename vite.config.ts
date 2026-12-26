import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const here = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: here('./web'),
  // Relative paths, so the site works from any address on a static host.
  base: './',
  // Finished datasets are served exactly as the builder wrote them.
  publicDir: here('./data'),
  plugins: [react()],
  build: { outDir: here('./dist'), emptyOutDir: true, chunkSizeWarningLimit: 1500 },
  test: {
    root: here('.'),
    projects: [
      { extends: true, test: { name: 'core', include: ['core/**/*.test.ts'], environment: 'jsdom' } },
      { extends: true, test: { name: 'builder', include: ['builder/**/*.test.ts'], environment: 'node' } },
      { extends: true, test: { name: 'web', include: ['web/**/*.test.{ts,tsx}'], environment: 'jsdom' } },
    ],
  },
});
