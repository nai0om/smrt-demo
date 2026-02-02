# 🚀 SMRT Chatbot - Quick Start Guide

## Step 1: Add Your OpenAI API Key

Create a file called `.env` in the `backend` folder:

```bash
cd backend
cat > .env << 'EOF'
PORT=3000
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview
EOF
```

**Replace `sk-your-actual-api-key-here` with your actual OpenAI API key!**

Get your API key from: https://platform.openai.com/api-keys

## Step 2: Run the Application

From the project root:

```bash
./start-dev.sh
```

## Step 3: Open Your Browser

Visit: **http://localhost:5173**

---

## That's It! 🎉

You should see:
- ✅ **Connected** status (green indicator)
- 💬 Welcome message from the chatbot
- 🎨 Beautiful purple gradient interface

Type a message and press Send to start chatting!

---

## Troubleshooting

**Backend won't start (Port 3000 in use)?**
```bash
lsof -ti :3000 | xargs kill -9
```

**Frontend won't start (Port 5173 in use)?**
```bash
lsof -ti :5173 | xargs kill -9
```

**Chatbot not responding intelligently?**
- Make sure you added your OpenAI API key to `backend/.env`
- Restart the servers after adding the key

---

For more details, see:
- `README.md` - Full documentation
- `SETUP_COMPLETE.md` - Setup verification
- `backend/ENV_SETUP.md` - Environment configuration guide



