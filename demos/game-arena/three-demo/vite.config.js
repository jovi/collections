import {defineConfig} from 'vite';
import {fileURLToPath} from 'node:url';

export default defineConfig({
  server: {fs: {allow: [fileURLToPath(new URL('..', import.meta.url))]}},
  build: {
    rolldownOptions: {
      input: {
        qinglan: fileURLToPath(new URL('./index.html', import.meta.url)),
        jade: fileURLToPath(new URL('./jade.html', import.meta.url)),
        island: fileURLToPath(new URL('./island.html', import.meta.url)),
        lotus: fileURLToPath(new URL('./lotus.html', import.meta.url)),
      },
    },
  },
});
