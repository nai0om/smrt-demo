import { createApp } from 'vue';
import './style.css';
import router from './router';
import Root from './Root.vue';

const app = createApp(Root);
app.use(router);
app.mount('#app');

// Register service worker for Mapbox tile caching
// This makes the map load much faster on repeat visits and enables limited offline functionality
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('✅ Service Worker registered for map caching:', registration.scope);
        
        // Optional: Pre-cache Singapore tiles on first load
        // Uncomment this to download all Singapore tiles immediately (slower first load, but faster offline)
        // setTimeout(() => {
        //   registration.active?.postMessage({ type: 'PRECACHE_TILES' });
        // }, 5000);
      })
      .catch(error => {
        console.error('❌ Service Worker registration failed:', error);
      });
  });
}
