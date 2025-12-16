# 🤖 SMRT Chatbot

A modern, full-stack chatbot application built with TypeScript backend and Vue.js frontend.

## 🏗️ Project Structure

```
smrt-chatbot/
├── backend/              # TypeScript/Express backend
│   ├── src/
│   │   └── index.ts     # Main server file
│   ├── package.json
│   └── tsconfig.json
├── frontend/            # Vue.js frontend
│   ├── src/
│   │   ├── App.vue     # Main Vue component
│   │   ├── main.ts     # Application entry point
│   │   └── style.css   # Global styles
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── start-dev.sh         # Development server launcher
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))

### Installation & Setup

1. **Get your OpenAI API Key** from https://platform.openai.com/api-keys

2. **Configure the backend** by creating `backend/.env`:

```bash
PORT=3000
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
```

> 📝 See `backend/ENV_SETUP.md` for detailed instructions

3. **Run the development script**:

```bash
./start-dev.sh
```

This script will:
1. ✅ Check for required dependencies
2. 📦 Install backend and frontend packages (if not already installed)
3. 🚀 Start both servers concurrently

### Accessing the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/api/health

## 🛠️ Manual Setup

If you prefer to run the servers separately:

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## 📡 API Endpoints

### GET `/api/health`
Health check endpoint to verify backend and OpenAI configuration.

**Response:**
```json
{
  "status": "ok",
  "message": "SMRT Chatbot Backend is running",
  "openai": "configured",
  "timestamp": "2025-12-16T10:30:00.000Z"
}
```

### POST `/api/chat`
Send a message to the chatbot (powered by OpenAI).

**Request:**
```json
{
  "message": "Hello, I want to give feedback about my journey",
  "sessionId": "session_12345"
}
```

**Response:**
```json
{
  "response": "Hello! I'd be happy to help you share your feedback. Which MRT line did you travel on today?",
  "timestamp": "2025-12-16T10:30:00.000Z"
}
```

### POST `/api/welcome`
Generate a context-aware welcome message.

**Request:**
```json
{
  "context": {
    "line": "North-South Line",
    "station": "Jurong East"
  }
}
```

**Response:**
```json
{
  "message": "Hello! Welcome to SMRT Commuter Feedback. How was your ride on the North-South Line at Jurong East today? I'm here to help collect your feedback! 🚇",
  "timestamp": "2025-12-16T10:30:00.000Z"
}
```

### POST `/api/clear-session`
Clear conversation history for a session.

**Request:**
```json
{
  "sessionId": "session_12345"
}
```

## 🎨 Features

- ✨ **Modern UI**: Beautiful gradient design with smooth animations
- 🤖 **OpenAI-Powered**: Intelligent conversational AI using GPT-4
- 💬 **Context-Aware**: Chatbot understands SMRT operations and Singapore MRT lines
- 🎯 **SMRT-Specific**: Configured for commuter feedback collection
- 🔄 **Session Management**: Maintains conversation context across messages
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile
- 🔒 **Secure**: Environment variables protect your API keys
- 🚀 **Hot Reload**: Instant updates during development

## 🔧 Development

### Backend Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Run production build

### Frontend Scripts

- `npm run dev` - Start Vite development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 📦 Tech Stack

### Backend
- **TypeScript** - Type-safe JavaScript
- **Express** - Fast web framework
- **OpenAI** - GPT-4 powered conversational AI
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

### Frontend
- **Vue 3** - Progressive JavaScript framework
- **TypeScript** - Type safety
- **Vite** - Next-generation frontend tooling
- **Axios** - HTTP client

## 🎯 Chatbot Capabilities

The SMRT Commuter Feedback Assistant is configured to:

- ✅ Welcome commuters with warm, friendly greetings
- ✅ Collect feedback about train journeys (cleanliness, crowding, temperature, etc.)
- ✅ Understand all Singapore MRT lines (North-South, East-West, Circle, etc.)
- ✅ Show empathy for negative experiences
- ✅ Offer to escalate serious issues to human agents
- ✅ Maintain conversation context throughout the chat
- ✅ Provide structured feedback for SMRT operations analysis

## 🎯 Next Steps

To enhance your chatbot further, consider:

1. **Database**: Add PostgreSQL or MongoDB for persistent message history
2. **Analytics Dashboard**: Track feedback trends and sentiment analysis
3. **QR Code Integration**: Auto-populate station/line context from QR scans
4. **Live Agent Handoff**: Integrate with customer service platform
5. **WebSocket**: Real-time bidirectional communication
6. **Deployment**: Deploy to Vercel, Railway, or AWS
7. **Multi-language Support**: Add support for Chinese, Malay, Tamil

## 📝 License

MIT

## 🤝 Contributing

Feel free to submit issues and enhancement requests!

---

**Happy Coding! 🚀**

