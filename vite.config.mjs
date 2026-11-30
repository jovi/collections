import { readdirSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.PAGES_BASE || '/',
  build: {
    rollupOptions: {
      input: [
        'index.html',
        'demos/wave-field/index.html',
        ...readdirSync('projects').map(slug => `projects/${slug}/index.html`),
      ],
    },
  },
});
