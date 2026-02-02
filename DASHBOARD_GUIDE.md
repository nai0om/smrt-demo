# SMRT Dashboard Implementation Guide

## ✅ **Dashboard Features Implemented**

### **1. SQLite Database** 
- Local database for demo purposes
- Tables for surveys and complaints
- Automatic initialization
- Located at: `backend/data/smrt-feedback.db`

### **2. Backend API Endpoints**

#### Survey & Complaint Storage
- `POST /api/survey` - Now saves to database
- `POST /api/complaint` - Now saves to database

#### Dashboard Data APIs
- `GET /api/dashboard/stats` - Analytics and summary statistics
- `GET /api/dashboard/map-data` - Station coordinates with complaint/survey data

### **3. Dashboard Page**

**URL:** `http://localhost:5173/dashboard`

#### Features:
1. **Summary Cards**
   - Total Surveys
   - Total Complaints  
   - Average Rating
   - Stations Tracked

2. **Interactive Mapbox Map**
   - Red markers: Complaint locations
   - Green markers: Survey feedback locations
   - Popup on hover with details
   - Centered on Singapore

3. **Analytics Charts**
   - Survey Ratings Distribution (bar chart)
   - Complaints by Category (bar chart)
   - Sentiment Analysis (positive/neutral/negative)
   - Complaint Status Tracker

4. **Recent Activity**
   - Last 5 surveys
   - Last 5 complaints
   - Timestamps and details

### **4. SMRT Station Coordinates**

Added 180+ SMRT station coordinates for:
- North-South Line (Red)
- East-West Line (Green)
- Circle Line (Yellow)
- Downtown Line (Blue)
- Thomson-East Coast Line (Brown)
- North-East Line (Purple)
- All LRT lines

---

## **Setup Instructions**

### **1. Mapbox Token (Optional)**

The dashboard uses Mapbox for the map visualization. You can:

**Option A: Use Default Public Token** (Already configured)
- Works out of the box for testing
- Limited to 50,000 map loads/month

**Option B: Get Your Own Free Token**
1. Go to https://www.mapbox.com/
2. Sign up for free account
3. Create an access token
4. Create `frontend/.env`:
   ```
   VITE_MAPBOX_TOKEN=your_actual_mapbox_token_here
   ```

### **2. Running the Dashboard**

```bash
# Start both servers
./start-dev.sh

# Backend: http://localhost:3000
# Chatbot: http://localhost:5173
# Dashboard: http://localhost:5173/dashboard
```

### **3. Navigation**

- From Chatbot → Click "📊 Dashboard" button in header
- From Dashboard → Click "← Back to Chatbot" link
- Direct URL: `http://localhost:5173/dashboard`

---

## **Database Schema**

### **Surveys Table**
```sql
CREATE TABLE surveys (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  rating INTEGER NOT NULL,
  category TEXT NOT NULL,
  comments TEXT,
  line TEXT,
  station TEXT,
  asset_id TEXT,
  sentiment TEXT,
  session_id TEXT,
  timestamp TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### **Complaints Table**
```sql
CREATE TABLE complaints (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  reference_number TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  line TEXT NOT NULL,
  station TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  priority TEXT DEFAULT 'normal',
  status TEXT DEFAULT 'pending',
  session_id TEXT,
  timestamp TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

---

## **API Response Examples**

### **/api/dashboard/stats**
```json
{
  "totals": {
    "surveys": 45,
    "complaints": 12,
    "averageRating": 4.2
  },
  "surveys": {
    "byRating": [
      { "rating": 5, "count": 20 },
      { "rating": 4, "count": 15 }
    ],
    "byCategory": [...],
    "sentiment": [
      { "sentiment": "positive", "count": 30 },
      { "sentiment": "neutral", "count": 10 },
      { "sentiment": "negative", "count": 5 }
    ]
  },
  "complaints": {
    "byCategory": [...],
    "byStatus": [...],
    "byPriority": [...]
  },
  "recent": {
    "surveys": [...],
    "complaints": [...]
  }
}
```

### **/api/dashboard/map-data**
```json
{
  "complaints": [
    {
      "station": "Orchard",
      "line": "North-South Line",
      "count": 3,
      "high_priority_count": 1,
      "latitude": 1.3041,
      "longitude": 103.8320,
      "type": "complaint"
    }
  ],
  "surveys": [...],
  "allStations": [...]
}
```

---

## **Styling**

Dashboard follows SMRT branding:
- **Primary Color:** SMRT Red (#EE2028)
- **Gradient Headers:** Red to Dark Red
- **Complaint Markers:** Red circles
- **Survey Markers:** Green circles
- **Cards:** White with shadow
- **Background:** Gradient gray

---

## **Testing**

### **1. Submit Test Data**

**Via Chatbot:**
1. Visit http://localhost:5173
2. Submit surveys via QR URLs or complaint form
3. Data automatically saved to database

**Via API:**
```bash
# Submit test survey
curl -X POST http://localhost:3000/api/survey \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "category": "Cleanliness",
    "comments": "Very clean train!",
    "context": {
      "line": "North-South Line",
      "station": "Orchard"
    },
    "timestamp": "2025-12-16T10:00:00Z"
  }'

# Submit test complaint
curl -X POST http://localhost:3000/api/complaint \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Broken escalator",
    "category": "Equipment Malfunction",
    "line": "Circle Line",
    "station": "Dhoby Ghaut",
    "name": "John Doe",
    "phone": "+65 9123 4567",
    "email": "john@example.com",
    "timestamp": "2025-12-16T10:30:00Z"
  }'
```

### **2. View Dashboard**
1. Navigate to http://localhost:5173/dashboard
2. Verify statistics are displayed
3. Check map markers appear at correct locations
4. Hover over markers to see popups
5. Scroll to view charts and recent activity

---

## **Files Created/Modified**

### **Backend**
- ✅ `backend/src/services/database.service.ts` - Database operations
- ✅ `backend/src/data/station-coordinates.ts` - 180+ station coordinates
- ✅ `backend/src/index.ts` - Added dashboard API endpoints
- ✅ `backend/package.json` - Added better-sqlite3

### **Frontend**
- ✅ `frontend/src/Dashboard.vue` - Main dashboard component
- ✅ `frontend/src/dashboard-style.css` - Dashboard styling
- ✅ `frontend/src/Root.vue` - Router root component
- ✅ `frontend/src/router/index.ts` - Vue Router configuration
- ✅ `frontend/src/main.ts` - Updated to use router
- ✅ `frontend/src/App.vue` - Added dashboard link
- ✅ `frontend/src/style.css` - Added header styles
- ✅ `frontend/package.json` - Added mapbox-gl, vue-router

---

## **Production Considerations**

For production deployment:

1. **Database:** Replace SQLite with PostgreSQL/MySQL
2. **Mapbox Token:** Use your own production token
3. **Authentication:** Add admin login for dashboard
4. **Real-time Updates:** Add WebSocket for live data
5. **Export:** Add CSV/PDF export functionality
6. **Filtering:** Add date range and station filters
7. **Alerts:** Add email/SMS notifications for high-priority complaints

---

## **Troubleshooting**

### Map not loading?
- Check Mapbox token in browser console
- Verify internet connection (Mapbox requires internet)
- Check browser console for errors

### No data showing?
- Submit test surveys/complaints first
- Check database file exists: `backend/data/smrt-feedback.db`
- Verify API endpoints return data: `/api/dashboard/stats`

### Markers not appearing?
- Verify station coordinates match exactly
- Check browser console for coordinate errors
- Ensure line names match between data and coordinates

---

**Status:** ✅ **Fully Implemented and Ready for Testing**  
**Date:** December 16, 2025  
**Version:** 1.0.0



