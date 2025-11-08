// Import Express.js
require('dotenv').config();
const express = require('express');
const axios = require('axios');

// Create an Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Set port and verify_token
const port = process.env.PORT || 3000;
const verifyToken = process.env.VERIFY_TOKEN;

// OpenAI Configuration
const openaiApiKey = process.env.OPENAI_API_KEY;
const openaiEndpoint = process.env.OPENAI_ENDPOINT;

// WhatsApp Configuration
const whatsappAccessToken = process.env.WHATSAPP_ACCESS_TOKEN;
const whatsappPhoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
const whatsappTestNumber = process.env.WHATSAPP_TEST_NUMBER;

// Function to send message to OpenAI
async function sendToOpenAI(payload) {
  try {
    console.log('\n--- Sending to OpenAI ---');
    console.log('Payload:', JSON.stringify(payload, null, 2));

    const response = await axios.post(
      openaiEndpoint,
      {
        model: 'gpt-3.5-turbo', // You can change this to gpt-4 if needed
        messages: [
          {
            role: 'system',
            content: 'You are a helpful WhatsApp assistant. Respond concisely and helpfully.'
          },
          {
            role: 'user',
            content: JSON.stringify(payload)
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n--- OpenAI Response ---');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('\n--- OpenAI Error ---');
    console.error('Error:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Function to send message to WhatsApp
async function sendToWhatsApp(message) {
  try {
    console.log('\n--- Sending to WhatsApp ---');
    console.log('Message:', message);

    const whatsappUrl = `https://graph.facebook.com/v22.0/${whatsappPhoneNumberId}/messages`;

    const response = await axios.post(
      whatsappUrl,
      {
        messaging_product: 'whatsapp',
        to: whatsappTestNumber,
        type: 'text',
        text: {
          body: message
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${whatsappAccessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('\n--- WhatsApp Response ---');
    console.log(JSON.stringify(response.data, null, 2));

    return response.data;
  } catch (error) {
    console.error('\n--- WhatsApp Error ---');
    console.error('Error:', error.response ? error.response.data : error.message);
    throw error;
  }
}

// Route for GET requests (webhook verification)
app.get('/', (req, res) => {
  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).end();
  }
});

// Route for POST requests (webhook events)
app.post('/', async (req, res) => {
  const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  console.log(`\n\n========================================`);
  console.log(`Webhook received ${timestamp}`);
  console.log(`========================================`);
  console.log('\n--- Incoming Payload ---');
  console.log(JSON.stringify(req.body, null, 2));

  // Respond immediately to acknowledge receipt
  res.status(200).end();

  // Process the webhook asynchronously
  try {
    // Step 1: Send payload to OpenAI
    const openaiResponse = await sendToOpenAI(req.body);

    // Step 2: Send OpenAI response to WhatsApp
    await sendToWhatsApp(openaiResponse);

    console.log('\n✅ Workflow completed successfully!\n');
  } catch (error) {
    console.error('\n❌ Workflow failed:', error.message);
  }
});

// Start the server
app.listen(port, () => {
  console.log(`\n========================================`);
  console.log(`🚀 Server is running on port ${port}`);
  console.log(`========================================\n`);
});