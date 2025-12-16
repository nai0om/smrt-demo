import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import { generateChatResponse, generateWelcomeMessage } from './services/openai.service';

const app = express();
const PORT = process.env.PORT || 3000;

// Store conversation history per session (in production, use Redis or database)
const conversationStore = new Map<string, any[]>();

// Middleware
app.use(cors());
app.use(express.json());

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
    const { rating, category, comments, context, timestamp } = req.body;
    
    // Validate required fields
    if (!rating || !category) {
      return res.status(400).json({
        error: 'Rating and category are required',
      });
    }

    // Log survey data (in production, save to database)
    const surveyData = {
      rating,
      category,
      comments: comments || '',
      context: context || {},
      timestamp: timestamp || new Date().toISOString(),
      sentiment: rating >= 4 ? 'positive' : rating >= 3 ? 'neutral' : 'negative'
    };

    console.log('Survey submitted:', JSON.stringify(surveyData, null, 2));

    // TODO: Save to database
    // await db.surveys.insert(surveyData);

    res.json({
      success: true,
      message: 'Survey submitted successfully',
      data: surveyData,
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

app.listen(PORT, () => {
  console.log(`🚀 Backend server is running on http://localhost:${PORT}`);
  console.log(`📡 API endpoints:`);
  console.log(`   - GET  /api/health`);
  console.log(`   - POST /api/chat`);
  console.log(`   - POST /api/welcome`);
  console.log(`   - POST /api/clear-session`);
  
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_openai_api_key_here') {
    console.log(`\n⚠️  WARNING: OpenAI API key not configured!`);
    console.log(`   Please add your API key to backend/.env file:`);
    console.log(`   OPENAI_API_KEY=your_actual_key_here\n`);
  } else {
    console.log(`\n✅ OpenAI API configured and ready!\n`);
  }
});

