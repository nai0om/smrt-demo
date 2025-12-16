# 🗺️ Mapbox Offline & Local Caching Guide for SMRT Project

## Overview

This guide explains how to use Mapbox maps locally/offline for your SMRT chatbot dashboard, specifically optimized for Singapore.

---

## ⚡ Quick Solution: Service Worker Caching (Recommended)

The service worker automatically caches map tiles as users browse, making subsequent loads much faster and enabling limited offline functionality.

### How It Works

1. **First Visit**: Tiles download normally from Mapbox
2. **Subsequent Visits**: Tiles load from browser cache (instant!)
3. **Offline Mode**: Previously viewed areas work offline

### Implementation Status

✅ Service worker created: `frontend/public/sw.js`
⏳ Need to register it in your app

---

## 📦 Setup Instructions

### Step 1: Register Service Worker

Update your `frontend/src/main.ts`:

```typescript
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

const app = createApp(App)
app.use(router)
app.mount('#app')

// Register service worker for map caching
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('✅ Service Worker registered:', registration.scope);
        
        // Optional: Pre-cache Singapore tiles on first load
        setTimeout(() => {
          registration.active?.postMessage({ type: 'PRECACHE_TILES' });
        }, 5000); // Wait 5 seconds after load
      })
      .catch(error => {
        console.error('❌ Service Worker registration failed:', error);
      });
  });
}
```

### Step 2: Update Vite Config

Ensure service worker is copied to build output.

Update `frontend/vite.config.ts`:

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  // Copy service worker to public folder
  publicDir: 'public',
})
```

### Step 3: Create Public Folder

```bash
mkdir -p frontend/public
# sw.js is already created there
```

### Step 4: Test It

```bash
# Start the app
./start-dev.sh

# Open browser dev tools
# Go to Application > Service Workers
# You should see "Service Worker registered"

# Visit the dashboard, then refresh
# Tiles will load from cache (much faster!)
```

---

## 🎯 Caching Strategies

### Strategy 1: Cache-First (Current Implementation)

**Pros:**
- Fast repeat visits
- Works partially offline
- No extra API calls after first load

**Cons:**
- First load still requires internet
- Cache can get large (50-200MB for Singapore at multiple zoom levels)

### Strategy 2: Pre-cache Singapore on Install

Uncomment the pre-cache functionality in `sw.js`:

**Pros:**
- Dashboard works offline immediately after first visit
- All Singapore MRT stations cached

**Cons:**
- Initial load is slower (downloads ~30-50 tiles)
- Uses more storage

### Strategy 3: Network-First with Fallback

Modify `sw.js` to always try network first:

```javascript
// In sw.js fetch handler
event.respondWith(
  fetch(event.request)
    .then(response => {
      // Cache the new version
      caches.open(CACHE_NAME).then(cache => {
        cache.put(event.request, response.clone());
      });
      return response;
    })
    .catch(() => {
      // Fallback to cache if offline
      return caches.match(event.request);
    })
);
```

---

## 🌐 Alternative: Self-Hosted Tiles (Advanced)

If you want **complete offline capability** without Mapbox API limits:

### Option A: TileServer GL + OpenMapTiles

```bash
# 1. Download Singapore OSM data
wget https://download.geofabrik.de/asia/singapore-latest.osm.pbf

# 2. Install tilemaker
brew install tilemaker  # macOS
# or apt install tilemaker  # Linux

# 3. Generate vector tiles
tilemaker --input singapore-latest.osm.pbf \
          --output singapore.mbtiles \
          --config resources/config-openmaptiles.json \
          --process resources/process-openmaptiles.lua

# 4. Serve tiles locally
docker run -it -v $(pwd):/data -p 8080:8080 maptiler/tileserver-gl \
  -p 8080 /data/singapore.mbtiles
```

### Update Your Dashboard

```typescript
// In Dashboard.vue
map = new mapboxgl.Map({
  container: mapContainer.value,
  style: 'http://localhost:8080/styles/basic-preview/style.json', // Local tiles!
  center: [103.8198, 1.3521],
  zoom: 11,
  pitch: 45,
  bearing: 0,
  antialias: true,
});
```

### Storage Requirements

| Zoom Level | Singapore Area | Storage Size |
|------------|----------------|--------------|
| 0-10       | Country        | ~100 MB      |
| 11-13      | City           | ~300 MB      |
| 14-16      | Streets        | ~1.5 GB      |
| 17-18      | Buildings      | ~5 GB        |

**Recommendation**: Zoom 0-13 is perfect for your SMRT dashboard (stations + lines).

---

## 🔧 Performance Optimizations

### 1. Reduce Mapbox Requests

```typescript
// In Dashboard.vue - only load what's needed
map = new mapboxgl.Map({
  container: mapContainer.value,
  style: 'mapbox://styles/mapbox/light-v11', // Lighter style
  center: [103.8198, 1.3521],
  zoom: 11,
  maxZoom: 15, // Limit max zoom to reduce tile requests
  minZoom: 10, // Limit min zoom
  maxBounds: [ // Restrict to Singapore
    [103.6, 1.15], // Southwest
    [104.1, 1.5]   // Northeast
  ],
});
```

### 2. Lazy Load Map

```vue
<!-- In Dashboard.vue -->
<div v-if="showMap" ref="mapContainer" class="map-container"></div>

<script>
const showMap = ref(false);

onMounted(() => {
  // Load stats first, map second
  await fetchDashboardData();
  showMap.value = true; // Show map only when needed
  nextTick(() => initializeMap());
});
</script>
```

### 3. Static Fallback

For reports/exports, use Mapbox Static API:

```typescript
// Generate static map image (no live tiles needed)
function generateStaticMap(center: [number, number], zoom: number) {
  const token = import.meta.env.VITE_MAPBOX_TOKEN;
  return `https://api.mapbox.com/styles/v1/mapbox/light-v11/static/${center[0]},${center[1]},${zoom},0,45/800x600@2x?access_token=${token}`;
}
```

---

## 📊 Storage Estimates

| Caching Strategy | Storage Used | Load Time (First) | Load Time (Cached) |
|------------------|--------------|-------------------|---------------------|
| No Cache         | 0 MB         | 2-3 seconds       | 2-3 seconds         |
| Service Worker   | 50-150 MB    | 2-3 seconds       | 0.2-0.5 seconds     |
| Pre-cache SG     | 200-300 MB   | 5-10 seconds      | 0.1-0.2 seconds     |
| Self-hosted      | 1-5 GB       | 0.5-1 second      | 0.1-0.2 seconds     |

---

## ⚖️ Legal Considerations

### Mapbox Terms of Service

**Allowed:**
✅ Caching tiles in browser for up to 30 days
✅ Service worker caching for performance
✅ Offline use for cached tiles (reasonable duration)

**Not Allowed:**
❌ Bulk downloading tiles for offline distribution
❌ Circumventing API rate limits
❌ Sharing cached tiles with other users
❌ Storing tiles permanently on servers

**Self-Hosting (OpenStreetMap):**
✅ Completely allowed
✅ Must provide attribution
✅ Data is ODbL licensed (open)
✅ No API limits or costs

---

## 🎯 Recommendation for SMRT Project

**Use Service Worker Caching** because:

1. ✅ **Easy to implement** (already created for you)
2. ✅ **Free** (within Mapbox free tier: 50,000 loads/month)
3. ✅ **Fast** (2-3 second first load, <0.5s after)
4. ✅ **No infrastructure** (client-side only)
5. ✅ **Legal** (complies with Mapbox ToS)
6. ✅ **Maintenance-free** (auto-updates with Mapbox)

**Consider Self-Hosting if:**
- You expect >50,000 dashboard views/month
- You need 100% offline capability
- You want complete control
- Budget allows for infrastructure

---

## 🚀 Next Steps

1. ✅ **Service worker created** (`frontend/public/sw.js`)
2. ⏳ **Register service worker** (update `main.ts`)
3. ⏳ **Test caching** (open dev tools → Application)
4. ⏳ **Monitor performance** (check cache size)
5. ⏳ **Optional**: Enable pre-caching for instant offline mode

---

## 📞 Support

If you need help with:
- Self-hosting tiles → Check [TileServer GL docs](https://tileserver.readthedocs.io/)
- Mapbox alternatives → Try [MapLibre GL JS](https://maplibre.org/)
- OpenStreetMap data → Visit [Geofabrik Downloads](https://download.geofabrik.de/asia/singapore.html)

---

**Status**: ✅ Service Worker Created  
**Next**: Register in `main.ts` and test  
**Estimated Setup Time**: 10-15 minutes  
**Performance Gain**: 5-10x faster repeat loads

