import { defineConfig } from 'vite';

export default defineConfig({
  // One copy of three, even though kit/ and the experiment both import it.
  resolve: { dedupe: ['three'] },
  // The dev server stays on this machine only. Never set server.host.
  server: { port: 4330, strictPort: true },
  // main.js uses top-level await, which needs a modern build target.
  // Three.js alone is about 850 kB, so the default 500 kB warning is noise.
  build: { target: 'esnext', chunkSizeWarningLimit: 1000 },
});
