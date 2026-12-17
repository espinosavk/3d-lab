import { defineConfig } from 'vite';

export default defineConfig({
  // One copy of three, even though kit/ and the experiment both import it.
  resolve: { dedupe: ['three'] },
  // The dev server stays on this machine only. Never set server.host.
  server: { port: 4330, strictPort: true },
  // main.js uses top-level await, which needs a modern build target.
  build: { target: 'esnext' },
});
