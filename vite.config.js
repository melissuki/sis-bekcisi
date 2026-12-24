import { defineConfig } from 'vite';

// Three.js tek başına ~600 KB; uyarı eşiğini buna göre yükselt.
// base './': derlenen oyun hangi klasörden sunulursa sunulsun dosyalarını bulsun.
export default defineConfig({
  base: './',
  build: { chunkSizeWarningLimit: 900, target: 'es2022' },
});
