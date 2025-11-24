import { defineConfig } from 'vite';

export default defineConfig({
  // Use relative asset paths so builds work on GitHub Pages regardless of repo name
  base: './',
  // Emit the built site to docs/ so you can point GitHub Pages at that folder
  build: {
    outDir: 'docs'
  }
});
