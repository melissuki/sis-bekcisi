import { defineConfig } from 'vite';

// Three.js tek başına ~600 KB; uyarı eşiğini buna göre yükselt.
export default defineConfig({
  build: { chunkSizeWarningLimit: 900, target: 'es2022' },
});
