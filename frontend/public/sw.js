// Service Worker for Mapbox Tile Caching
// This caches Mapbox tiles as users browse, making repeat visits faster

const CACHE_NAME = 'mapbox-tiles-v1';
const SINGAPORE_BOUNDS = {
  minLng: 103.6,
  maxLng: 104.1,
  minLat: 1.15,
  maxLat: 1.5
};

// Install service worker
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing...');
  self.skipWaiting();
});

// Activate service worker
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Clearing old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  return self.clients.claim();
});

// Intercept fetch requests
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Only cache Mapbox tile requests
  if (url.hostname.includes('api.mapbox.com') && 
      (url.pathname.includes('/v4/') || url.pathname.includes('/tiles/'))) {
    
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        // Return cached version if available
        if (cachedResponse) {
          console.log('Service Worker: Serving from cache:', url.pathname);
          return cachedResponse;
        }
        
        // Otherwise fetch and cache
        return fetch(event.request).then((response) => {
          // Only cache successful responses
          if (!response || response.status !== 200 || response.type === 'error') {
            return response;
          }
          
          // Clone the response before caching
          const responseToCache = response.clone();
          
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
            console.log('Service Worker: Cached new tile:', url.pathname);
          });
          
          return response;
        }).catch((error) => {
          console.error('Service Worker: Fetch failed, checking cache...', error);
          return cachedResponse || new Response('Offline - tile not cached', { status: 503 });
        });
      })
    );
  }
  
  // For non-tile requests, just fetch normally
  event.respondWith(fetch(event.request));
});

// Pre-cache critical Singapore tiles (optional - can be heavy)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRECACHE_TILES') {
    console.log('Service Worker: Pre-caching Singapore tiles...');
    
    const zoom = 11; // Match your dashboard's default zoom
    const tileUrls = generateSingaporeTileUrls(zoom);
    
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.addAll(tileUrls);
      })
    );
  }
});

// Generate tile URLs for Singapore at a given zoom level
function generateSingaporeTileUrls(zoom) {
  const tiles = [];
  const bounds = SINGAPORE_BOUNDS;
  
  // Convert lat/lng to tile coordinates
  const minTileX = lngToTileX(bounds.minLng, zoom);
  const maxTileX = lngToTileX(bounds.maxLng, zoom);
  const minTileY = latToTileY(bounds.maxLat, zoom); // Note: Y is inverted
  const maxTileY = latToTileY(bounds.minLat, zoom);
  
  // Limit to prevent too many tiles (adjust as needed)
  const maxTiles = 50;
  let count = 0;
  
  for (let x = minTileX; x <= maxTileX && count < maxTiles; x++) {
    for (let y = minTileY; y <= maxTileY && count < maxTiles; y++) {
      tiles.push(`https://api.mapbox.com/v4/mapbox.streets/${zoom}/${x}/${y}.mvt?access_token=YOUR_TOKEN`);
      count++;
    }
  }
  
  return tiles;
}

// Helper functions to convert coordinates to tile numbers
function lngToTileX(lng, zoom) {
  return Math.floor((lng + 180) / 360 * Math.pow(2, zoom));
}

function latToTileY(lat, zoom) {
  return Math.floor((1 - Math.log(Math.tan(lat * Math.PI / 180) + 1 / Math.cos(lat * Math.PI / 180)) / Math.PI) / 2 * Math.pow(2, zoom));
}

