<template>
  <div class="app-container">
    <!-- Survey Modal -->
    <div v-if="showSurvey" class="survey-overlay" @click="closeSurvey">
      <div class="survey-modal" @click.stop>
        <div class="survey-header">
          <h2>📋 Quick Feedback Survey</h2>
          <button class="close-btn" @click="closeSurvey">×</button>
        </div>
        
        <div class="survey-content">
          <!-- Location Info -->
          <div v-if="surveyContext.line" class="survey-context">
            <p><strong>Line:</strong> {{ surveyContext.line }}</p>
            <p v-if="surveyContext.station"><strong>Station:</strong> {{ surveyContext.station }}</p>
            <p v-if="surveyContext.assetId"><strong>Asset:</strong> {{ surveyContext.assetId }}</p>
          </div>

          <!-- Star Rating -->
          <div class="survey-section">
            <label>How was your journey today?</label>
            <div class="star-rating">
              <span 
                v-for="star in 5" 
                :key="star"
                class="star"
                :class="{ active: star <= surveyData.rating }"
                @click="surveyData.rating = star"
              >
                ★
              </span>
            </div>
          </div>

          <!-- Category Buttons -->
          <div class="survey-section">
            <label>What would you like to comment on?</label>
            <div class="category-chips">
              <button 
                v-for="cat in categories" 
                :key="cat"
                class="chip"
                :class="{ active: surveyData.category === cat }"
                @click="surveyData.category = cat"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <!-- Free Text -->
          <div class="survey-section">
            <label>Additional Comments (Optional)</label>
            <textarea 
              v-model="surveyData.comments"
              placeholder="Tell us more about your experience..."
              rows="4"
            ></textarea>
          </div>

          <!-- Submit Button -->
          <button 
            class="submit-survey-btn" 
            @click="submitSurvey"
            :disabled="!surveyData.rating || !surveyData.category"
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>

    <div class="chat-container">
      <header class="chat-header">
        <h1>🚇 SMRT Commuter Feedback</h1>
        <div class="status-indicator" :class="{ connected: isConnected }">
          {{ isConnected ? '● Connected' : '● Disconnected' }}
        </div>
      </header>

      <div class="messages-container" ref="messagesContainer">
        <div
          v-for="(msg, index) in messages"
          :key="index"
          class="message"
          :class="msg.type"
        >
          <div class="message-content">
            <div class="message-header">
              <span class="message-sender">{{ msg.type === 'user' ? 'You' : 'Bot' }}</span>
              <span class="message-time">{{ msg.time }}</span>
            </div>
            <div class="message-text">{{ msg.text }}</div>
          </div>
        </div>

        <div v-if="isLoading" class="message bot">
          <div class="message-content">
            <div class="message-header">
              <span class="message-sender">Bot</span>
            </div>
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <form class="input-container" @submit.prevent="sendMessage">
        <input
          v-model="inputMessage"
          type="text"
          placeholder="Type your message..."
          :disabled="isLoading || !isConnected"
          class="message-input"
        />
        <button
          type="submit"
          :disabled="!inputMessage.trim() || isLoading || !isConnected"
          class="send-button"
        >
          <span v-if="!isLoading">Send</span>
          <span v-else>...</span>
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue';
import axios from 'axios';

interface Message {
  type: 'user' | 'bot';
  text: string;
  time: string;
}

interface SurveyContext {
  line?: string;
  station?: string;
  assetId?: string;
}

interface SurveyData {
  rating: number;
  category: string;
  comments: string;
}

const messages = ref<Message[]>([]);
const inputMessage = ref('');
const isLoading = ref(false);
const isConnected = ref(false);
const messagesContainer = ref<HTMLElement | null>(null);

// Survey state
const showSurvey = ref(false);
const surveyContext = ref<SurveyContext>({});
const surveyData = ref<SurveyData>({
  rating: 0,
  category: '',
  comments: ''
});

const categories = [
  'Crowding',
  'Cleanliness',
  'Temperature',
  'Staff Helpfulness',
  'Wait Times',
  'Signage',
  'Safety',
  'Other'
];

const checkConnection = async () => {
  try {
    await axios.get('/api/health');
    isConnected.value = true;
  } catch (error) {
    isConnected.value = false;
    console.error('Backend connection failed:', error);
  }
};

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
    }
  });
};

const getTime = () => {
  const now = new Date();
  return now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value || !isConnected.value) {
    return;
  }

  const userMessage = inputMessage.value;
  messages.value.push({
    type: 'user',
    text: userMessage,
    time: getTime(),
  });

  inputMessage.value = '';
  isLoading.value = true;
  scrollToBottom();

  try {
    const sessionId = sessionStorage.getItem('chatSessionId') || generateSessionId();
    sessionStorage.setItem('chatSessionId', sessionId);

    const response = await axios.post('/api/chat', {
      message: userMessage,
      sessionId: sessionId,
    });

    messages.value.push({
      type: 'bot',
      text: response.data.response,
      time: getTime(),
    });
  } catch (error) {
    messages.value.push({
      type: 'bot',
      text: 'Sorry, I encountered an error. Please try again.',
      time: getTime(),
    });
    console.error('Error sending message:', error);
  } finally {
    isLoading.value = false;
    scrollToBottom();
  }
};

const generateSessionId = () => {
  return 'session_' + Date.now() + '_' + Math.random().toString(36).substring(7);
};

// Survey functions
const closeSurvey = () => {
  showSurvey.value = false;
};

const submitSurvey = async () => {
  try {
    await axios.post('/api/survey', {
      ...surveyData.value,
      context: surveyContext.value,
      timestamp: new Date().toISOString()
    });

    // Show thank you message
    messages.value.push({
      type: 'bot',
      text: 'Thank you for your feedback! Your input helps us improve our service. 🙏',
      time: getTime(),
    });

    // Reset and close
    surveyData.value = { rating: 0, category: '', comments: '' };
    showSurvey.value = false;
    scrollToBottom();
  } catch (error) {
    console.error('Survey submission error:', error);
    alert('Failed to submit survey. Please try again.');
  }
};

// Parse URL parameters for QR code context
const parseUrlParams = () => {
  const params = new URLSearchParams(window.location.search);
  const line = params.get('line');
  const station = params.get('station');
  const assetId = params.get('asset');
  const autoSurvey = params.get('survey');

  if (line || station || assetId) {
    surveyContext.value = {
      line: line || undefined,
      station: station || undefined,
      assetId: assetId || undefined
    };

    // Auto-open survey if survey=1 parameter exists
    if (autoSurvey === '1') {
      showSurvey.value = true;
    }
  }

  return surveyContext.value;
};

onMounted(async () => {
  await checkConnection();
  
  // Parse QR code parameters
  const context = parseUrlParams();
  
  if (isConnected.value) {
    try {
      const response = await axios.post('/api/welcome', {
        context: context
      });
      
      messages.value.push({
        type: 'bot',
        text: response.data.message,
        time: getTime(),
      });
    } catch (error) {
      messages.value.push({
        type: 'bot',
        text: 'Hello! Welcome to the SMRT Commuter Feedback Chatbot. How can we improve your journey today? 🚇',
        time: getTime(),
      });
    }
    scrollToBottom();
  }
});
</script>

<style scoped>
/* Styles will be in the next file */
</style>

