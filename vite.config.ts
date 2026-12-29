import { defineConfig } from 'vite';

// base: './' keeps every asset relative, so the static build works from any
// sub-folder or static host (GitHub Pages, Cloudflare, preview links, etc.).
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 4173,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
  },
});
