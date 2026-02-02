# 🔑 Environment Setup Instructions

## Step 1: Get Your OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign in or create an account
3. Click "Create new secret key"
4. Copy the API key (it starts with `sk-`)

## Step 2: Configure the Backend

1. Navigate to the `backend` folder
2. Create a file named `.env` (note the dot at the beginning)
3. Add your OpenAI API key to the file:

```
PORT=3000

# OpenAI Configuration
OPENAI_API_KEY=sk-your-actual-api-key-here
OPENAI_MODEL=gpt-4-turbo-preview

# Optional: Customize the chatbot behavior
CHATBOT_NAME=SMRT Commuter Feedback Assistant
```

## Step 3: Replace the Placeholder

Replace `sk-your-actual-api-key-here` with your actual OpenAI API key.

## Step 4: Start the Application

Run the start script:

```bash
./start-dev.sh
```

The backend will automatically detect if the API key is configured and show you a status message.

## ⚠️ Important Notes

- **Keep your API key secret!** Never commit it to Git
- The `.env` file is already in `.gitignore` to protect your key
- You can change the model to `gpt-3.5-turbo` for lower costs
- The chatbot is configured specifically for SMRT commuter feedback

## 🧪 Testing the Configuration

Once running, you can test the API:

```bash
# Check if OpenAI is configured
curl http://localhost:3000/api/health

# Should return: {"openai": "configured"} if successful
```

## 💰 Cost Considerations

- GPT-4 Turbo: ~$0.01 per 1K tokens (more intelligent)
- GPT-3.5 Turbo: ~$0.0005 per 1K tokens (faster, cheaper)

For testing, you might want to use `gpt-3.5-turbo` in your `.env` file.



