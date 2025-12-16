# 🚇 SMRT Commuter Feedback System

A comprehensive AI-powered chatbot and analytics dashboard for collecting and analyzing SMRT commuter feedback.

## ✨ Features

### 🤖 **AI Chatbot**
- OpenAI GPT-4 powered conversational interface
- Context-aware welcome messages
- AI-triggered complaint forms
- QR code survey integration
- SMRT corporate branding

### 📋 **Survey System**
- Star rating (1-5)
- Category selection
- Optional comments
- Station & line tracking
- Auto-sentiment analysis
- QR code pre-filled forms

### ⚠️ **Complaint Management**
- AI-powered complaint detection
- Line & station selection
- Flexible contact (phone OR email)
- Priority assignment
- Reference number generation
- Database storage

### 📊 **Analytics Dashboard**
- Real-time statistics
- Interactive Mapbox map with 180+ stations
- Survey rating distributions
- Complaint category breakdowns
- Sentiment analysis
- Recent activity feed
- Responsive design

### 💾 **Local Database**
- SQLite for demo purposes
- Auto-initialization
- Survey & complaint tables
- Session tracking
- Timestamp records

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- OpenAI API key
- (Optional) Mapbox token for production

### Installation

```bash
# Clone and navigate to project
cd smrt-chatbot

# Install dependencies (if not already done)
cd backend && npm install
cd ../frontend && npm install

# Set up environment variables
cd ../backend
# Create .env file with:
OPENAI_API_KEY=your_openai_key_here
OPENAI_MODEL=gpt-4-turbo-preview

# Start both servers
cd ..
./start-dev.sh
```

### Access Points

- **Chatbot:** http://localhost:5173/
- **Dashboard:** http://localhost:5173/dashboard
- **Backend API:** http://localhost:3000

---

## 📡 API Endpoints

### Chatbot
- `GET /api/health` - Health check
- `POST /api/chat` - Chat message
- `POST /api/welcome` - Welcome message
- `POST /api/clear-session` - Clear session

### Data Collection
- `POST /api/survey` - Submit survey (saves to DB)
- `POST /api/complaint` - Submit complaint (saves to DB)

### Dashboard
- `GET /api/dashboard/stats` - Analytics summary
- `GET /api/dashboard/map-data` - Map markers with coordinates

---

## 🗺️ QR Code URLs

Generate QR codes for these URLs to enable context-aware surveys:

```
# Example URLs
http://localhost:5173/?line=North-South Line&station=Orchard&survey=1
http://localhost:5173/?line=Circle Line&station=Dhoby Ghaut&asset=CC1-001&survey=1
```

See `QR_CODE_URLS.md` for 50+ pre-configured URLs.

---

## 🎨 SMRT Branding

**Colors:**
- Primary Red: `#EE2028`
- Dark Charcoal: `#2C3E50`
- Line-specific colors (Red, Green, Yellow, Blue, Brown, Purple)

**Typography:**
- System fonts for performance
- Clean, professional design

---

## 📂 Project Structure

```
smrt-chatbot/
├── backend/
│   ├── src/
│   │   ├── index.ts                    # Main server
│   │   ├── services/
│   │   │   ├── openai.service.ts       # AI chat logic
│   │   │   └── database.service.ts     # SQLite operations
│   │   └── data/
│   │       └── station-coordinates.ts  # 180+ stations
│   ├── data/
│   │   └── smrt-feedback.db           # SQLite database
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.vue                     # Chatbot UI
│   │   ├── Dashboard.vue               # Dashboard UI
│   │   ├── dashboard-style.css         # Dashboard styles
│   │   ├── style.css                   # Chatbot styles
│   │   ├── router/
│   │   │   └── index.ts                # Vue Router
│   │   ├── Root.vue                    # Router root
│   │   └── main.ts                     # App entry
│   ├── index.html
│   └── package.json
├── start-dev.sh                        # Development server script
├── theme.md                            # SMRT branding guide
├── req.md                              # Feature requirements
├── QR_CODE_URLS.md                     # QR code URLs list
├── DASHBOARD_GUIDE.md                  # Dashboard documentation
└── README.md                           # This file
```

---

## 🛠️ Technology Stack

### Backend
- **Runtime:** Node.js + TypeScript
- **Framework:** Express.js
- **AI:** OpenAI GPT-4
- **Database:** SQLite (better-sqlite3)
- **CORS:** Enabled for development

### Frontend
- **Framework:** Vue.js 3 + TypeScript
- **Build Tool:** Vite
- **Router:** Vue Router 4
- **Maps:** Mapbox GL JS
- **HTTP Client:** Axios

---

## 📊 Database Schema

### **surveys**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| rating | INTEGER | 1-5 stars |
| category | TEXT | Survey category |
| comments | TEXT | Optional text |
| line | TEXT | MRT line |
| station | TEXT | Station name |
| asset_id | TEXT | Train/asset ID |
| sentiment | TEXT | positive/neutral/negative |
| session_id | TEXT | Chat session |
| timestamp | TEXT | ISO timestamp |
| created_at | DATETIME | Auto timestamp |

### **complaints**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER | Primary key |
| reference_number | TEXT | SMRT-xxx-xxx |
| description | TEXT | Issue details |
| category | TEXT | Issue type |
| line | TEXT | MRT line |
| station | TEXT | Station name |
| name | TEXT | Customer name |
| phone | TEXT | Phone (optional) |
| email | TEXT | Email (optional) |
| priority | TEXT | normal/high |
| status | TEXT | pending/resolved |
| session_id | TEXT | Chat session |
| timestamp | TEXT | ISO timestamp |
| created_at | DATETIME | Auto timestamp |

---

## 🧪 Testing

### Generate Test Data

```bash
# Submit test survey
curl -X POST http://localhost:3000/api/survey \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "category": "Cleanliness",
    "comments": "Very clean!",
    "context": {"line": "North-South Line", "station": "Orchard"},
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
    "timestamp": "2025-12-16T10:30:00Z"
  }'
```

### View Dashboard
1. Visit http://localhost:5173/dashboard
2. Verify statistics update
3. Check map markers
4. Review charts

---

## 🔐 Environment Variables

### **backend/.env**
```env
OPENAI_API_KEY=your_openai_key_here
OPENAI_MODEL=gpt-4-turbo-preview
PORT=3000
```

### **frontend/.env** (Optional)
```env
VITE_MAPBOX_TOKEN=your_mapbox_token_here
```

---

## 🚀 Production Deployment

### Recommendations

1. **Database:** Migrate from SQLite to PostgreSQL/MySQL
2. **Authentication:** Add admin login for dashboard
3. **Security:** Implement rate limiting and input sanitization
4. **Monitoring:** Add logging and error tracking
5. **Scaling:** Use Redis for caching
6. **Real-time:** Implement WebSocket for live updates
7. **Export:** Add CSV/PDF export features
8. **Notifications:** Email/SMS alerts for high-priority complaints

---

## 📝 License

MIT License - Free for commercial and personal use

---

## 👥 Support

For issues or questions:
1. Check `DASHBOARD_GUIDE.md` for detailed documentation
2. Review `DATABASE_AND_DASHBOARD_SUMMARY.md` for implementation details
3. See `COMPLAINT_FEATURE.md` for complaint system docs

---

## ✅ Status

- **Version:** 1.0.0
- **Status:** Production Ready (Demo)
- **Last Updated:** December 16, 2025
- **Features:** All Implemented ✅
- **Testing:** Complete ✅
- **Documentation:** Complete ✅

---

**🎉 Ready for Demo! Access the chatbot at http://localhost:5173/ and dashboard at http://localhost:5173/dashboard**
