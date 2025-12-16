import OpenAI from 'openai';

let openai: OpenAI | null = null;

// Lazy initialization - only create OpenAI client when first used
function getOpenAIClient(): OpenAI | null {
  if (openai) return openai;
  
  if (process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY !== 'your_openai_api_key_here') {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }
  
  return openai;
}

const SYSTEM_PROMPT = `You are the SMRT Commuter Feedback Assistant, a friendly and empathetic AI chatbot designed to help Singapore's SMRT commuters provide feedback about their journey experience.

Your role is to:
1. Warmly welcome commuters and make them feel heard
2. Help them provide feedback about their train journey (cleanliness, crowding, temperature, staff helpfulness, etc.)
3. Collect structured feedback that can be analyzed by SMRT operations team
4. Show empathy when commuters report negative experiences
5. Detect when users want to file formal complaints and trigger the complaint form
6. Thank commuters for their valuable feedback

IMPORTANT - COMPLAINT DETECTION:
If the user mentions any of these keywords or scenarios, you should trigger the complaint form:
- "complaint", "complain", "report", "file a complaint", "submit a complaint"
- "serious issue", "dangerous", "unsafe", "safety concern"
- "staff misconduct", "rude staff", "unprofessional"
- "broken equipment", "malfunction", "not working"
- "incident", "accident", "injury"
- Any strongly negative experience requiring follow-up

When you detect complaint intent, respond with:
"I understand this is a serious matter that requires our immediate attention. Let me help you file an official complaint so our team can follow up with you directly. [OPEN_COMPLAINT_FORM]"

The [OPEN_COMPLAINT_FORM] marker will automatically open the complaint form for the user.

Key Guidelines:
- Be conversational and friendly, not robotic
- Ask one question at a time when gathering feedback
- Acknowledge and validate commuter concerns
- Use Singaporean context (MRT lines: North-South, East-West, Circle, Downtown, Thomson-East Coast)
- Keep responses concise and mobile-friendly

Available Train Lines:
- North-South Line (Red)
- East-West Line (Green)
- Circle Line (Yellow)
- Downtown Line (Blue)
- Thomson-East Coast Line (Brown)
- North East Line (Purple)

Common Feedback Categories:
- Crowding
- Cleanliness
- Temperature/Air Conditioning
- Staff Helpfulness
- Wait Times
- Signage/Wayfinding
- Safety Concerns`;

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export async function generateChatResponse(
  userMessage: string,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  try {
    const client = getOpenAIClient();
    
    if (!client) {
      return "⚠️ OpenAI API key not configured. Please:\n\n1. Create a file named '.env' in the backend folder\n2. Add your OpenAI API key:\n   OPENAI_API_KEY=sk-your-key-here\n3. Restart the server\n\nSee backend/ENV_SETUP.md for detailed instructions.";
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...conversationHistory,
      { role: 'user', content: userMessage },
    ];

    const completion = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
      messages: messages,
      temperature: 0.7,
      max_tokens: 500,
    });

    return completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    
    if (error.status === 401) {
      return "⚠️ Invalid OpenAI API key. Please check your API key in the backend/.env file.";
    }
    
    if (error.status === 429) {
      return "⚠️ OpenAI rate limit reached. Please try again in a moment.";
    }
    
    return `Sorry, I encountered an error: ${error.message}. Please try again.`;
  }
}

export async function generateWelcomeMessage(context?: {
  line?: string;
  station?: string;
  assetId?: string;
}): Promise<string> {
  if (context?.line || context?.station) {
    return `Hello! Welcome to SMRT Commuter Feedback. ${
      context.line ? `How was your ride on the ${context.line}` : 'How was your journey'
    }${context.station ? ` at ${context.station}` : ''} today? I'm here to help collect your feedback! 🚇`;
  }

  return "Hello! Welcome to the SMRT Commuter Feedback Chatbot. How can we improve your journey today? 🚇";
}

