import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Single self-contained HTML: easy to host anywhere (artifact page, itch.io, Capacitor shell).
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { target: 'es2022', outDir: 'dist', assetsInlineLimit: 100_000_000, chunkSizeWarningLimit: 4000 },
});
