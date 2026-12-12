import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 3000,
    open: false
  },
  // All scene assets are generated at runtime.
  publicDir: false
});
