<template>
  <div class="app-container">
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

const messages = ref<Message[]>([]);
const inputMessage = ref('');
const isLoading = ref(false);
const isConnected = ref(false);
const messagesContainer = ref<HTMLElement | null>(null);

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

onMounted(async () => {
  await checkConnection();
  
  if (isConnected.value) {
    try {
      const response = await axios.post('/api/welcome', {
        context: {} // Can include line, station, assetId from QR code later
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

