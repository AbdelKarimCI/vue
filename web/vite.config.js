import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';

/**
 * Configuration Vite 4 pour la SPA Vue 3.3.
 * - Resolve vers src/
 * - Alias @ -> src
 * - Build SSR-ready pour Electron/CLI (assets inlined)
 */
export default {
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
    target: 'es2019',
    sourcemap: true,
    emptyOutDir: true,
    outDir: 'dist',
    assetsDir: 'assets'
  }
};
