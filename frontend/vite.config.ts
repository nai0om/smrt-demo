import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
  // Vite automatically copies files from 'public' folder to build output
  // This includes our service worker (sw.js) for map tile caching
  publicDir: 'public',
});


