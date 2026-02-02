import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

import { generateChatResponse, generateWelcomeMessage } from './services/openai.service';
import { saveSurvey, saveComplaint, getDashboardStats, getComplaintsByStation, getSurveysByStation } from './services/database.service';
import { stationCoordinates } from './data/station-coordinates';

const app = express();
const PORT = process.env.PORT || 3000;

// Store conversation history per session (in production, use Redis or database)
const conversationStore = new Map<string, any[]>();

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from public folder (frontend build)
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));

// Routes
app.get('/api/health', (req: Request, res: Response) => {
  const isOpenAIConfigured = !!(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here');
  
  res.json({ 
    status: 'ok',
    message: 'SMRT Chatbot Backend is running',
    openai: isOpenAIConfigured ? 'configured' : 'not configured',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, sessionId = 'default', context } = req.body;
    
    if (!message || message.trim() === '') {
      return res.status(400).json({
        error: 'Message is required',
      });
    }

    // Get or create conversation history
    let history = conversationStore.get(sessionId) || [];

    // Generate response using OpenAI
    const response = await generateChatResponse(message, history);

    // Update conversation history
    history.push(
      { role: 'user', content: message },
      { role: 'assistant', content: response }
    );

    // Keep only last 10 messages to avoid token limits
    if (history.length > 20) {
      history = history.slice(-20);
    }

    conversationStore.set(sessionId, history);

    res.json({
      response,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    res.status(500).json({
      error: 'An error occurred while processing your message',
      details: error.message,
    });
  }
});

app.post('/api/welcome', async (req: Request, res: Response) => {
  try {
    const { context } = req.body;
    const welcomeMessage = await generateWelcomeMessage(context);
    
    res.json({
      message: welcomeMessage,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Welcome message error:', error);
    res.status(500).json({
      error: 'An error occurred while generating welcome message',
      details: error.message,
    });
  }
});

app.post('/api/clear-session', (req: Request, res: Response) => {
  const { sessionId = 'default' } = req.body;
  conversationStore.delete(sessionId);
  
  res.json({
    message: 'Session cleared',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/survey', async (req: Request, res: Response) => {
  try {
    const { rating, category, comments, context, timestamp, sessionId } = req.body;
    
    // Validate required fields
    if (!rating || !category) {
      return res.status(400).json({
        error: 'Rating and category are required',
      });
    }

    const sentiment = rating >= 4 ? 'positive' : rating >= 3 ? 'neutral' : 'negative';

    const surveyData = {
      rating,
      category,
      comments: comments || '',
      line: context?.line || null,
      station: context?.station || null,
      assetId: context?.assetId || null,
      sentiment,
      sessionId: sessionId || null,
      timestamp: timestamp || new Date().toISOString(),
    };

    // Save to database
    const savedSurvey = saveSurvey(surveyData);
    
    console.log('✅ Survey saved to database:', savedSurvey.id);

    res.json({
      success: true,
      message: 'Survey submitted successfully',
      id: savedSurvey.id,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Survey submission error:', error);
    res.status(500).json({
      error: 'An error occurred while submitting survey',
      details: error.message,
    });
  }
});

app.post('/api/complaint', async (req: Request, res: Response) => {
  try {
    const { description, category, line, station, name, phone, email, context, timestamp, sessionId } = req.body;
    
    // Validate required fields
    if (!description || !category || !line || !station || !name) {
      return res.status(400).json({
        error: 'Description, category, line, station, and name are required',
      });
    }

    // Validate at least one contact method
    if (!phone && !email) {
      return res.status(400).json({
        error: 'At least one contact method (phone or email) is required',
      });
    }

    // Generate reference number
    const referenceNumber = 'SMRT-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7).toUpperCase();
    
    const priority = category === 'Safety Issue' || category === 'Security Concern' ? 'high' : 'normal';

    const complaintData = {
      referenceNumber,
      description,
      category,
      line,
      station,
      name,
      phone: phone || '',
      email: email || '',
      priority,
      status: 'pending',
      sessionId: sessionId || null,
      timestamp: timestamp || new Date().toISOString(),
    };

    // Save to database
    const savedComplaint = saveComplaint(complaintData);
    
    console.log('🚨 Complaint saved to database:', savedComplaint.id, referenceNumber);

    res.json({
      success: true,
      message: 'Complaint submitted successfully',
      referenceNumber: referenceNumber,
      id: savedComplaint.id,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('Complaint submission error:', error);
    res.status(500).json({
      error: 'An error occurred while submitting complaint',
      details: error.message,
    });
  }
});

// Dashboard API endpoints
app.get('/api/dashboard/stats', (req: Request, res: Response) => {
  try {
    const stats = getDashboardStats();
    res.json(stats);
  } catch (error: any) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats', details: error.message });
  }
});

app.get('/api/dashboard/map-data', (req: Request, res: Response) => {
  try {
    const complaints = getComplaintsByStation();
    const surveys = getSurveysByStation();
    
    // Merge with station coordinates
    const complaintMarkers = complaints.map((c: any) => {
      // Try exact match first (station + line)
      let coords = stationCoordinates.find(s => s.name === c.station && s.line === c.line);
      
      // If no exact match, try matching just the station name (in case line is wrong)
      if (!coords) {
        coords = stationCoordinates.find(s => s.name === c.station);
      }
      
      return {
        ...c,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        type: 'complaint'
      };
    }).filter((c: any) => c.latitude && c.longitude);

    const surveyMarkers = surveys.map((s: any) => {
      // Try exact match first (station + line)
      let coords = stationCoordinates.find(sc => sc.name === s.station && sc.line === s.line);
      
      // If no exact match, try matching just the station name (in case line is wrong)
      if (!coords) {
        coords = stationCoordinates.find(sc => sc.name === s.station);
      }
      
      return {
        ...s,
        latitude: coords?.latitude,
        longitude: coords?.longitude,
        type: 'survey'
      };
    }).filter((s: any) => s.latitude && s.longitude);

    res.json({
      complaints: complaintMarkers,
      surveys: surveyMarkers,
      allStations: stationCoordinates
    });
  } catch (error: any) {
    console.error('Map data error:', error);
    res.status(500).json({ error: 'Failed to fetch map data', details: error.message });
  }
});

// ===== TICKETING SYSTEM ENDPOINTS =====

// Get all tickets (complaints and surveys)
app.get('/api/tickets', (req: Request, res: Response) => {
  try {
    const { getAllTickets } = require('./services/database.service');
    const tickets = getAllTickets();
    res.json({ tickets });
  } catch (error: any) {
    console.error('Get tickets error:', error);
    res.status(500).json({ error: 'Failed to fetch tickets', details: error.message });
  }
});

// Get ticket by ID and type
app.get('/api/tickets/:type/:id', (req: Request, res: Response) => {
  try {
    const { type, id } = req.params;
    const { getComplaintById, getSurveyById } = require('./services/database.service');
    
    let ticket;
    if (type === 'complaint') {
      ticket = getComplaintById(parseInt(id));
    } else if (type === 'survey') {
      ticket = getSurveyById(parseInt(id));
    } else {
      return res.status(400).json({ error: 'Invalid ticket type' });
    }

    if (!ticket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json({ ticket });
  } catch (error: any) {
    console.error('Get ticket error:', error);
    res.status(500).json({ error: 'Failed to fetch ticket', details: error.message });
  }
});

// Update complaint status
app.patch('/api/tickets/complaint/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, priority, resolutionReason, resolvedBy } = req.body;
    
    const { updateComplaintStatus } = require('./services/database.service');
    
    const updatedTicket = updateComplaintStatus(parseInt(id), {
      status,
      priority,
      resolutionReason,
      resolvedBy,
    });

    res.json({ 
      success: true, 
      ticket: updatedTicket,
      message: 'Ticket updated successfully'
    });
  } catch (error: any) {
    console.error('Update ticket error:', error);
    res.status(500).json({ error: 'Failed to update ticket', details: error.message });
  }
});

// Serve frontend for all non-API routes (SPA support)
app.get('*', (req: Request, res: Response) => {
  const indexPath = path.join(publicPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      res.status(404).json({ error: 'Not found' });
    }
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   - GET  /api/health`);
  console.log(`   - POST /api/chat`);
  console.log(`   - POST /api/welcome`);
  console.log(`   - POST /api/clear-session`);
  console.log(`   - POST /api/survey`);
  console.log(`   - POST /api/complaint`);
  console.log(`   - GET  /api/dashboard/stats`);
  console.log(`   - GET  /api/dashboard/map-data`);
  console.log(`   - GET  /api/tickets`);
  console.log(`   - GET  /api/tickets/:type/:id`);
  console.log(`   - PATCH /api/tickets/complaint/:id`);
  console.log(`🌐 Frontend served from: ${publicPath}`);

  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.log(`\n⚠️  WARNING: OpenAI API key not configured!`);
    console.log(`   Please add your API key to backend/.env file:`);
    console.log(`   OPENAI_API_KEY=your_actual_key_here\n`);
  } else {
    console.log(`\n✅ OpenAI API configured and ready!\n`);
  }
});

