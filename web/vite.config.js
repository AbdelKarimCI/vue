import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

/**
 * Configuration Vite 5.4 pour la SPA Vue 3.5.
 * - Alias @ -> src pour partager les modules (Electron, CLI)
 * - Sourcemaps actifs en dev/prod pour faciliter le debugging multi-clients
 * - Build cible es2020 compatible avec Electron 30 et navigateurs modernes
 */
export default defineConfig({
  plugins: [
    vue()
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: 5173,
    host: '0.0.0.0'
  },
  build: {
    target: 'es2020',
    sourcemap: true,
    emptyOutDir: true,
    outDir: 'dist',
    assetsDir: 'assets'
  },
  css: {
    devSourcemap: true
  }
});
