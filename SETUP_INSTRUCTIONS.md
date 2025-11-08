# WhatsApp Webhook with OpenAI Integration

## Overview
This application receives webhook payloads from WhatsApp, processes them through OpenAI, and sends the AI response back to WhatsApp.

## Workflow
1. **Receive Webhook** → Incoming WhatsApp message payload
2. **Process with OpenAI** → Send payload to OpenAI API for processing
3. **Send Response** → Send OpenAI's response back to WhatsApp user

## Configuration

### Environment Variables (.env)
You need to update the `.env` file with your actual OpenAI API key:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here  # ⚠️ REPLACE THIS
OPENAI_ENDPOINT=https://api.openai.com/v1/chat/completions

# WhatsApp/Facebook Configuration (Already configured)
WHATSAPP_ACCESS_TOKEN=*from te api*
WHATSAPP_PHONE_NUMBER_ID=**your**
WHATSAPP_TEST_NUMBER=*your*
```

### What You Need to Do
1. **Get OpenAI API Key**: 
   - Go to https://platform.openai.com/api-keys
   - Create a new API key
   - Replace `your_openai_api_key_here` in `.env` with your actual key

2. **Optional - Change OpenAI Model**:
   - In `app.js` line 33, you can change `gpt-3.5-turbo` to `gpt-4` or other models

## Running the Application

```bash
# Start the server
node app.js
```

The server will start on port 3000 (or the PORT specified in .env).

## How It Works

### 1. Webhook Verification (GET request)
Facebook/WhatsApp will verify your webhook endpoint using a GET request with a challenge token.

### 2. Webhook Events (POST request)
When a message is received:
1. The payload is logged to console
2. The entire payload is sent to OpenAI for processing
3. OpenAI generates a response
4. The response is sent back to the WhatsApp user

### 3. API Endpoints Used

**OpenAI API:**
```
POST https://api.openai.com/v1/chat/completions
Headers:
  - Authorization: Bearer {OPENAI_API_KEY}
  - Content-Type: application/json
```

**WhatsApp API:**
```
POST https://graph.facebook.com/v22.0/{PHONE_NUMBER_ID}/messages
Headers:
  - Authorization: Bearer {WHATSAPP_ACCESS_TOKEN}
  - Content-Type: application/json
Body:
  {
    "messaging_product": "whatsapp",
    "to": "919111455392",
    "type": "text",
    "text": {
      "body": "AI generated message"
    }
  }
```

## Testing

### Test with curl:
```bash
# Send a test webhook payload
curl -X POST http://localhost:3000 \
  -H "Content-Type: application/json" \
  -d '{"test": "message", "from": "user123"}'
```

### Expected Console Output:
```
========================================
Webhook received 2025-11-07 12:34:56
========================================

--- Incoming Payload ---
{
  "test": "message",
  "from": "user123"
}

--- Sending to OpenAI ---
Payload: {...}

--- OpenAI Response ---
{...}

--- Sending to WhatsApp ---
Message: AI generated response

--- WhatsApp Response ---
{...}

✅ Workflow completed successfully!
```

## Troubleshooting

### OpenAI Errors
- **401 Unauthorized**: Check your OPENAI_API_KEY in .env
- **429 Rate Limit**: You've exceeded your API quota
- **Invalid Model**: Change the model name in app.js

### WhatsApp Errors
- **403 Forbidden**: Check your WHATSAPP_ACCESS_TOKEN
- **Invalid Phone Number**: Verify WHATSAPP_TEST_NUMBER format

## Notes
- The webhook responds with 200 immediately to avoid timeouts
- Processing happens asynchronously after the response
- All payloads and responses are logged to console for debugging
- The current implementation sends the entire webhook payload to OpenAI
- You may want to customize the OpenAI prompt based on your use case

## Customization

### To extract specific message content:
Modify the `sendToOpenAI` function to parse the WhatsApp payload and extract the actual message text instead of sending the entire payload.

### To change the AI behavior:
Modify the system message in `app.js` line 36-38:
```javascript
{
  role: 'system',
  content: 'Your custom instructions here'
}
```

