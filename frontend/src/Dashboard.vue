<template>
  <div class="dashboard-container">
    <header class="dashboard-header">
      <h1>🚇 SMRT Feedback Dashboard</h1>
      <div class="header-actions">
        <router-link to="/tickets" class="tickets-link">🎫 Tickets</router-link>
        <a href="/" class="back-link">← Back to Chatbot</a>
      </div>
    </header>

    <div class="dashboard-content" v-if="!loading">
      <!-- Main Layout: Map Left, Stats Right -->
      <div class="main-layout">
        <!-- Left Side: Map -->
        <div class="map-section">
          <div class="map-header">
            <h2>Station Feedback Map</h2>
            <button @click="toggleMapStyle" class="map-style-toggle">
              <span v-if="currentMapStyle === 'light'">🗺️ Detailed View</span>
              <span v-else>⚪ Minimal View</span>
            </button>
          </div>
          <div ref="mapContainer" class="map-container"></div>
          <div class="map-legend">
            <div class="legend-section">
              <strong>Station Ratings:</strong>
              <div class="legend-item">
                <div class="legend-marker excellent-marker"></div>
                <span>Excellent (4.5-5.0)</span>
              </div>
              <div class="legend-item">
                <div class="legend-marker good-marker"></div>
                <span>Good (3.5-4.4)</span>
              </div>
              <div class="legend-item">
                <div class="legend-marker average-marker"></div>
                <span>Average (2.5-3.4)</span>
              </div>
              <div class="legend-item">
                <div class="legend-marker poor-marker"></div>
                <span>Poor (1.0-2.4)</span>
              </div>
              <div class="legend-item">
                <div class="legend-marker complaint-marker"></div>
                <span>Has Complaints</span>
              </div>
            </div>
            <div class="legend-divider"></div>
            <div class="legend-section">
              <strong>Train Lines:</strong>
              <div class="legend-item">
                <div class="legend-line" style="background: #D42E12;"></div>
                <span>North-South (NS)</span>
              </div>
              <div class="legend-item">
                <div class="legend-line" style="background: #009645;"></div>
                <span>East-West (EW)</span>
              </div>
              <div class="legend-item">
                <div class="legend-line" style="background: #FA9E0D;"></div>
                <span>Circle (CC)</span>
              </div>
              <div class="legend-item">
                <div class="legend-line" style="background: #9900AA;"></div>
                <span>North-East (NE)</span>
              </div>
            <div class="legend-item">
              <div class="legend-line" style="background: #005EC4;"></div>
              <span>Downtown (DT)</span>
            </div>
            <div class="legend-item">
              <div class="legend-line" style="background: #9D5B25;"></div>
              <span>Thomson-EC (TE)</span>
            </div>
          </div>
          </div>
        </div>

        <!-- Right Side: Stats and Activity -->
        <div class="stats-sidebar">
          <!-- Summary Cards -->
          <div class="summary-cards">
            <div class="stat-card compact">
              <div class="stat-icon">📊</div>
              <div class="stat-content">
                <h3>Surveys</h3>
                <p class="stat-number">{{ stats.totals?.surveys || 0 }}</p>
              </div>
            </div>

            <div class="stat-card compact">
              <div class="stat-icon">⚠️</div>
              <div class="stat-content">
                <h3>Complaints</h3>
                <p class="stat-number">{{ stats.totals?.complaints || 0 }}</p>
              </div>
            </div>

            <div class="stat-card compact">
              <div class="stat-icon">⭐</div>
              <div class="stat-content">
                <h3>Avg Rating</h3>
                <p class="stat-number">{{ stats.totals?.averageRating?.toFixed(1) || '0.0' }}</p>
              </div>
            </div>
          </div>

          <!-- Top Stations Ranking -->
          <div class="ranking-card">
            <h3>🏆 Top Rated Stations</h3>
            <div class="ranking-list">
              <div
                v-for="(station, index) in topStations"
                :key="index"
                class="ranking-item"
              >
                <span class="rank">{{ index + 1 }}</span>
                <div class="ranking-info">
                  <div class="ranking-name">{{ station.station }}</div>
                  <div class="ranking-line">{{ station.line }}</div>
                </div>
                <span class="ranking-score">{{ station.avg_rating }}⭐</span>
              </div>
            </div>
          </div>

          <!-- Top Lines Ranking -->
          <div class="ranking-card">
            <h3>🚇 Line Performance</h3>
            <div class="ranking-list">
              <div
                v-for="(line, index) in topLines"
                :key="index"
                class="ranking-item"
              >
                <span class="rank">{{ index + 1 }}</span>
                <div class="ranking-info">
                  <div class="ranking-name">{{ line.line }}</div>
                  <div class="ranking-count">{{ line.count }} surveys</div>
                </div>
                <span class="ranking-score">{{ line.avg_rating }}⭐</span>
              </div>
            </div>
          </div>

          <!-- Top Topics -->
          <div class="ranking-card">
            <h3>📋 Top Feedback Topics</h3>
            <div class="topic-list">
              <div
                v-for="(topic, index) in topTopics"
                :key="index"
                class="topic-item"
              >
                <span class="topic-name">{{ topic.category }}</span>
                <div class="topic-bar">
                  <div
                    class="topic-fill"
                    :style="{ width: (topic.count / maxTopicCount) * 100 + '%' }"
                  ></div>
                  <span class="topic-count">{{ topic.count }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Recent Activity -->
          <div class="activity-card">
            <h3>📝 Latest Activity</h3>
            <div class="activity-list">
              <div
                v-for="(item, index) in recentActivity"
                :key="index"
                class="activity-item"
                :class="item.type"
              >
                <div class="activity-icon">{{ item.icon }}</div>
                <div class="activity-content">
                  <div class="activity-header">
                    <span class="activity-type">{{ item.typeLabel }}</span>
                    <span class="activity-time">{{ formatDate(item.created_at) }}</span>
                  </div>
                  <div class="activity-station">{{ item.station }} - {{ item.line }}</div>
                  <div class="activity-detail">{{ item.detail }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

    <div v-else class="loading">
      <div class="loading-spinner"></div>
      <p>Loading dashboard data...</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

// Train line colors from SMRT theme
const TRAIN_LINES = [
  { name: 'North-South Line', code: 'NS', color: '#D42E12' },
  { name: 'East-West Line', code: 'EW', color: '#009645' },
  { name: 'Circle Line', code: 'CC', color: '#FA9E0D' },
  { name: 'North-East Line', code: 'NE', color: '#9900AA' },
  { name: 'Downtown Line', code: 'DT', color: '#005EC4' },
  { name: 'Thomson-East Coast Line', code: 'TE', color: '#9D5B25' },
];

// Mapbox access token (you'll need to add this to your .env)
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN || 'pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw'; // Default public token for demo

const stats = ref<any>({});
const mapData = ref<any>({});
const loading = ref(true);
const mapContainer = ref<HTMLElement | null>(null);
let map: mapboxgl.Map | null = null;
const topStations = ref<any[]>([]);
const topLines = ref<any[]>([]);
const topTopics = ref<any[]>([]);
const maxTopicCount = ref(0);
const recentActivity = ref<any[]>([]);
const currentMapStyle = ref<'light' | 'streets'>('light'); // Default to white/minimal style

// Helper functions

function formatDate(dateString: string) {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleString('en-SG', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Initialize map
function initializeMap() {
  if (!mapContainer.value || map) return;

  // Center on Singapore with 3D perspective
  map = new mapboxgl.Map({
    container: mapContainer.value,
    style: 'mapbox://styles/mapbox/light-v11', // Default to light/minimal style
    center: [103.8198, 1.3521], // Singapore center
    zoom: 11,
    pitch: 45, // Tilt the map for 3D effect
    bearing: 0, // Rotation angle
    antialias: true, // Smooth 3D rendering
  });

  // Add navigation controls (zoom, rotation, pitch)
  map.addControl(new mapboxgl.NavigationControl({
    visualizePitch: true,
    showZoom: true,
    showCompass: true,
  }), 'top-right');

  // Add fullscreen control
  map.addControl(new mapboxgl.FullscreenControl(), 'top-right');

  // Add scale control
  map.addControl(new mapboxgl.ScaleControl({
    maxWidth: 100,
    unit: 'metric',
  }), 'bottom-left');

  map.on('load', () => {
    if (!map) return;

    // Add train line layers first (so they appear under markers)
    addTrainLines();

    // Add 3D buildings layer
    map.addLayer({
      id: '3d-buildings',
      source: 'composite',
      'source-layer': 'building',
      filter: ['==', 'extrude', 'true'],
      type: 'fill-extrusion',
      minzoom: 15,
      paint: {
        'fill-extrusion-color': '#aaa',
        'fill-extrusion-height': [
          'interpolate',
          ['linear'],
          ['zoom'],
          15,
          0,
          15.05,
          ['get', 'height'],
        ],
        'fill-extrusion-base': [
          'interpolate',
          ['linear'],
          ['zoom'],
          15,
          0,
          15.05,
          ['get', 'min_height'],
        ],
        'fill-extrusion-opacity': 0.6,
      },
    });

    // Add terrain for 3D effect
    map.addSource('mapbox-dem', {
      type: 'raster-dem',
      url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
      tileSize: 512,
      maxzoom: 14,
    });
    
    map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });

    addMarkers();
  });
}

// Add train line overlays to the map
function addTrainLines() {
  if (!map) return;

  // Get all stations from the map data
  const allStationsData = mapData.value;
  
  // Use allStations which has code property for proper ordering
  if (!allStationsData.allStations || allStationsData.allStations.length === 0) {
    return;
  }

  // Draw each train line
  TRAIN_LINES.forEach((line) => {
    // Special handling for East-West Line which has a branch
    if (line.code === 'EW') {
      drawEastWestLine(allStationsData.allStations);
      return;
    }

    // Special handling for Circle Line which forms a loop
    if (line.code === 'CC') {
      drawCircleLine(allStationsData.allStations);
      return;
    }

    // Get stations for this line and sort by code
    const lineStations = allStationsData.allStations
      .filter((s: any) => s.line === line.name && s.code)
      .sort((a: any, b: any) => {
        // Extract numeric part from code (e.g., "NS1" -> 1, "NS10" -> 10)
        const aNum = parseInt(a.code.replace(/[^0-9]/g, ''));
        const bNum = parseInt(b.code.replace(/[^0-9]/g, ''));
        return aNum - bNum;
      });
    
    if (lineStations.length < 2) return; // Need at least 2 points to draw a line

    // Build coordinates array in correct order
    const coordinates = lineStations.map((station: any) => [
      station.longitude,
      station.latitude
    ]);

    // Create GeoJSON source
    map!.addSource(`line-${line.code}`, {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: {
          name: line.name,
          code: line.code,
        },
        geometry: {
          type: 'LineString',
          coordinates: coordinates,
        },
      },
    });

    // Add line layer
    map!.addLayer({
      id: `line-${line.code}`,
      type: 'line',
      source: `line-${line.code}`,
      layout: {
        'line-join': 'round',
        'line-cap': 'round',
      },
      paint: {
        'line-color': line.color,
        'line-width': 4,
        'line-opacity': 0.8,
      },
    });
  });
}

// Special handling for Circle Line which forms a complete loop
function drawCircleLine(allStations: any[]) {
  if (!map) return;

  // Get all CC stations (Circle Line)
  const ccStations = allStations
    .filter((s: any) => s.line === 'Circle Line' && s.code && s.code.startsWith('CC'))
    .sort((a: any, b: any) => {
      const aNum = parseInt(a.code.replace(/[^0-9]/g, ''));
      const bNum = parseInt(b.code.replace(/[^0-9]/g, ''));
      return aNum - bNum;
    });

  if (ccStations.length < 2) return;

  // Build coordinates array
  const coordinates = ccStations.map((station: any) => [
    station.longitude,
    station.latitude
  ]);

  // Close the loop by connecting back to the first station (Dhoby Ghaut)
  if (coordinates.length > 0) {
    coordinates.push(coordinates[0]);
  }

  // Create GeoJSON source for the complete circle
  map!.addSource('line-CC', {
    type: 'geojson',
    data: {
      type: 'Feature',
      properties: { name: 'Circle Line', code: 'CC' },
      geometry: {
        type: 'LineString',
        coordinates: coordinates,
      },
    },
  });

  // Add line layer
  map!.addLayer({
    id: 'line-CC',
    type: 'line',
    source: 'line-CC',
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': '#FA9E0D',
      'line-width': 4,
      'line-opacity': 0.8,
    },
  });
}

// Special handling for East-West Line with Changi Airport branch
function drawEastWestLine(allStations: any[]) {
  if (!map) return;

  // Get all EW and CG stations
  const ewStations = allStations
    .filter((s: any) => s.line === 'East-West Line' && s.code && s.code.startsWith('EW'))
    .sort((a: any, b: any) => {
      const aNum = parseInt(a.code.replace(/[^0-9]/g, ''));
      const bNum = parseInt(b.code.replace(/[^0-9]/g, ''));
      return aNum - bNum;
    });

  const cgStations = allStations
    .filter((s: any) => s.line === 'East-West Line' && s.code && s.code.startsWith('CG'))
    .sort((a: any, b: any) => {
      const aNum = parseInt(a.code.replace(/[^0-9]/g, ''));
      const bNum = parseInt(b.code.replace(/[^0-9]/g, ''));
      return aNum - bNum;
    });

  // Draw main line (EW1 to EW33)
  if (ewStations.length >= 2) {
    const mainCoordinates = ewStations.map((station: any) => [
      station.longitude,
      station.latitude
    ]);

    map!.addSource('line-EW-main', {
      type: 'geojson',
      data: {
        type: 'Feature',
        properties: { name: 'East-West Line', code: 'EW' },
        geometry: {
          type: 'LineString',
          coordinates: mainCoordinates,
        },
      },
    });

    map!.addLayer({
      id: 'line-EW-main',
      type: 'line',
      source: 'line-EW-main',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': '#009645',
        'line-width': 4,
        'line-opacity': 0.8,
      },
    });
  }

  // Draw Changi Airport branch (from Tanah Merah EW4 to CG1 to CG2)
  if (cgStations.length > 0) {
    const tanahMerah = ewStations.find((s: any) => s.code === 'EW4');
    if (tanahMerah) {
      const branchCoordinates = [
        [tanahMerah.longitude, tanahMerah.latitude],
        ...cgStations.map((station: any) => [station.longitude, station.latitude])
      ];

      map!.addSource('line-EW-branch', {
        type: 'geojson',
        data: {
          type: 'Feature',
          properties: { name: 'East-West Line (Changi)', code: 'CG' },
          geometry: {
            type: 'LineString',
            coordinates: branchCoordinates,
          },
        },
      });

      map!.addLayer({
        id: 'line-EW-branch',
        type: 'line',
        source: 'line-EW-branch',
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': '#009645',
          'line-width': 4,
          'line-opacity': 0.8,
        },
      });
    }
  }
}

function getMarkerColor(avgRating: number, hasComplaints: boolean) {
  if (hasComplaints) return '#EE2028'; // SMRT Red for complaints
  if (avgRating >= 4.5) return '#00C853'; // Excellent - Green
  if (avgRating >= 3.5) return '#64DD17'; // Good - Light Green
  if (avgRating >= 2.5) return '#FFC107'; // Average - Amber
  return '#FF6D00'; // Poor - Orange
}

function addMarkers() {
  if (!map) return;

  // Create a map of stations with their data
  const stationDataMap = new Map();

  // Process surveys
  mapData.value.surveys?.forEach((survey: any) => {
    const key = `${survey.station}-${survey.line}`;
    if (!stationDataMap.has(key)) {
      stationDataMap.set(key, {
        station: survey.station,
        line: survey.line,
        lat: survey.latitude,
        lng: survey.longitude,
        ratings: [],
        surveyCount: 0,
        complaintCount: 0,
        highPriorityCount: 0,
      });
    }
    const data = stationDataMap.get(key);
    data.surveyCount += survey.count;
    data.ratings.push(...Array(survey.count).fill(survey.avg_rating));
  });

  // Process complaints
  mapData.value.complaints?.forEach((complaint: any) => {
    const key = `${complaint.station}-${complaint.line}`;
    if (!stationDataMap.has(key)) {
      stationDataMap.set(key, {
        station: complaint.station,
        line: complaint.line,
        lat: complaint.latitude,
        lng: complaint.longitude,
        ratings: [],
        surveyCount: 0,
        complaintCount: 0,
        highPriorityCount: 0,
      });
    }
    const data = stationDataMap.get(key);
    data.complaintCount += complaint.count;
    data.highPriorityCount += complaint.high_priority_count;
  });

  // Add markers for each station
  stationDataMap.forEach((data) => {
    const avgRating = data.ratings.length > 0 
      ? data.ratings.reduce((a: number, b: number) => a + b, 0) / data.ratings.length 
      : 0;
    const hasComplaints = data.complaintCount > 0;
    const color = getMarkerColor(avgRating, hasComplaints);

    const el = document.createElement('div');
    el.className = 'map-marker';
    el.style.width = hasComplaints ? '28px' : '22px';
    el.style.height = hasComplaints ? '28px' : '22px';
    el.style.borderRadius = '50%';
    el.style.backgroundColor = color;
    el.style.border = '3px solid white';
    el.style.boxShadow = '0 2px 8px rgba(0,0,0,0.4)';
    el.style.cursor = 'pointer';
    if (hasComplaints) {
      el.style.animation = 'pulse 2s infinite';
    }

    const popupContent = `
      <div style="padding: 12px; min-width: 200px;">
        <h3 style="margin: 0 0 8px 0; color: #2C3E50; font-size: 16px;">
          ${data.station}
        </h3>
        <p style="margin: 0 0 8px 0; color: #7F8C8D; font-size: 12px;">
          ${data.line}
        </p>
        ${data.surveyCount > 0 ? `
          <div style="margin-bottom: 6px;">
            <strong>📊 Surveys:</strong> ${data.surveyCount}<br/>
            <strong>⭐ Avg Rating:</strong> ${avgRating.toFixed(1)}/5.0
          </div>
        ` : ''}
        ${hasComplaints ? `
          <div style="color: #EE2028; font-weight: bold;">
            <strong>⚠️ Complaints:</strong> ${data.complaintCount}
            ${data.highPriorityCount > 0 ? `<br/><strong style="color: #D50000;">🔴 High Priority:</strong> ${data.highPriorityCount}` : ''}
          </div>
        ` : ''}
      </div>
    `;

    const popup = new mapboxgl.Popup({ offset: 25 }).setHTML(popupContent);

    new mapboxgl.Marker(el)
      .setLngLat([data.lng, data.lat])
      .setPopup(popup)
      .addTo(map!);
  });
}

// Fetch data
async function fetchDashboardData() {
  loading.value = true;
  try {
    const [statsResponse, mapResponse] = await Promise.all([
      axios.get('/api/dashboard/stats'),
      axios.get('/api/dashboard/map-data'),
    ]);

    stats.value = statsResponse.data;
    mapData.value = mapResponse.data;

    console.log('Dashboard data loaded:', { stats: stats.value, mapData: mapData.value });

    // Process data for rankings
    processRankings();
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
  } finally {
    loading.value = false;
  }
}

function processRankings() {
  // Calculate top stations by average rating
  const stationMap = new Map();

  // Process surveys
  mapData.value.surveys?.forEach((survey: any) => {
    const key = `${survey.station}-${survey.line}`;
    if (!stationMap.has(key)) {
      stationMap.set(key, {
        station: survey.station,
        line: survey.line,
        ratings: [],
        surveyCount: 0,
        complaintCount: 0,
      });
    }
    const data = stationMap.get(key);
    data.surveyCount += survey.count;
    // Add the rating multiple times based on count
    for (let i = 0; i < survey.count; i++) {
      data.ratings.push(Number(survey.avg_rating));
    }
  });

  // Process complaints
  mapData.value.complaints?.forEach((complaint: any) => {
    const key = `${complaint.station}-${complaint.line}`;
    if (!stationMap.has(key)) {
      stationMap.set(key, {
        station: complaint.station,
        line: complaint.line,
        ratings: [],
        surveyCount: 0,
        complaintCount: 0,
      });
    }
    stationMap.get(key).complaintCount += complaint.count;
  });

  // Calculate station rankings
  const stationsWithRatings = Array.from(stationMap.values())
    .filter((s) => s.ratings.length > 0)
    .map((s) => ({
      station: s.station,
      line: s.line,
      avg_rating: (s.ratings.reduce((a: number, b: number) => a + b, 0) / s.ratings.length).toFixed(1),
      count: s.surveyCount,
      complaints: s.complaintCount,
    }))
    .sort((a, b) => parseFloat(b.avg_rating) - parseFloat(a.avg_rating));

  topStations.value = stationsWithRatings.slice(0, 5);

  // Calculate line rankings
  const lineMap = new Map();
  mapData.value.surveys?.forEach((survey: any) => {
    if (!lineMap.has(survey.line)) {
      lineMap.set(survey.line, { line: survey.line, ratings: [], count: 0 });
    }
    const lineData = lineMap.get(survey.line);
    lineData.count += survey.count;
    for (let i = 0; i < survey.count; i++) {
      lineData.ratings.push(Number(survey.avg_rating));
    }
  });

  const linesWithRatings = Array.from(lineMap.values())
    .filter((l) => l.ratings.length > 0)
    .map((l) => ({
      line: l.line,
      avg_rating: (l.ratings.reduce((a: number, b: number) => a + b, 0) / l.ratings.length).toFixed(1),
      count: l.count,
    }))
    .sort((a, b) => parseFloat(b.avg_rating) - parseFloat(a.avg_rating));

  topLines.value = linesWithRatings.slice(0, 5);

  // Calculate top topics (combine survey and complaint categories)
  const topicMap = new Map();

  // Add survey categories
  stats.value.surveys?.byCategory?.forEach((item: any) => {
    const category = item.category;
    topicMap.set(category, (topicMap.get(category) || 0) + item.count);
  });

  // Add complaint categories
  stats.value.complaints?.byCategory?.forEach((item: any) => {
    const category = item.category;
    topicMap.set(category, (topicMap.get(category) || 0) + item.count);
  });

  topTopics.value = Array.from(topicMap.entries())
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  maxTopicCount.value = topTopics.value.length > 0 ? topTopics.value[0].count : 1;

  // Prepare recent activity
  const recentSurveys = (stats.value.recent?.surveys || []).map((s: any) => ({
    type: 'survey',
    icon: '📊',
    typeLabel: 'Survey',
    station: s.station || 'N/A',
    line: s.line || 'N/A',
    detail: `${s.category} - Rating: ${s.rating}⭐`,
    created_at: s.created_at,
  }));

  const recentComplaints = (stats.value.recent?.complaints || []).map((c: any) => ({
    type: 'complaint',
    icon: '⚠️',
    typeLabel: 'Complaint',
    station: c.station,
    line: c.line,
    detail: `${c.category} - ${c.priority === 'high' ? 'High Priority' : 'Normal'}`,
    created_at: c.created_at,
  }));

  recentActivity.value = [...recentSurveys, ...recentComplaints]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 10);
}

// Toggle map style between light (minimal) and streets (detailed)
function toggleMapStyle() {
  if (!map) return;
  
  if (currentMapStyle.value === 'light') {
    map.setStyle('mapbox://styles/mapbox/streets-v12');
    currentMapStyle.value = 'streets';
  } else {
    map.setStyle('mapbox://styles/mapbox/light-v11');
    currentMapStyle.value = 'light';
  }
  
  // Re-add all layers after style change
  map.once('styledata', () => {
    if (!map) return;
    
    // Re-add 3D buildings if on streets view
    if (currentMapStyle.value === 'streets') {
      map.addLayer({
        id: '3d-buildings',
        source: 'composite',
        'source-layer': 'building',
        filter: ['==', 'extrude', 'true'],
        type: 'fill-extrusion',
        minzoom: 15,
        paint: {
          'fill-extrusion-color': '#aaa',
          'fill-extrusion-height': [
            'interpolate',
            ['linear'],
            ['zoom'],
            15,
            0,
            15.05,
            ['get', 'height'],
          ],
          'fill-extrusion-base': [
            'interpolate',
            ['linear'],
            ['zoom'],
            15,
            0,
            15.05,
            ['get', 'min_height'],
          ],
          'fill-extrusion-opacity': 0.6,
        },
      });

      // Re-add terrain for 3D effect
      map.addSource('mapbox-dem', {
        type: 'raster-dem',
        url: 'mapbox://mapbox.mapbox-terrain-dem-v1',
        tileSize: 512,
        maxzoom: 14,
      });
      
      map.setTerrain({ source: 'mapbox-dem', exaggeration: 1.5 });
    }
    
    // Re-add train lines and markers
    addTrainLines();
    addMarkers();
  });
}

onMounted(async () => {
  await fetchDashboardData();
  // Initialize map after data is loaded
  setTimeout(() => {
    initializeMap();
  }, 100);
});
</script>

<style scoped src="./dashboard-style.css"></style>

