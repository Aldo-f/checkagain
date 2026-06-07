// src/server.js
const express = require('express');
const { config } = require('./config/env');
const { verifyGitHubSignature } = require('./webhook/verify');
const { handleWebhook } = require('./webhook/handler');

const app = express();

// Middleware to capture raw body for signature verification
app.use((req, res, next) => {
  let data = '';
  req.setEncoding('utf8');
  req.on('data', chunk => {
    data += chunk;
  });
  req.on('end', () => {
    req.rawBody = data;
    next();
  });
});

// Also parse JSON and urlencoded bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Webhook endpoint
app.post('/webhook', (req, res) => {
  // Verify the signature
  if (!verifyGitHubSignature(req, config.webhookSecret)) {
    return res.status(401).send('Invalid signature');
  }

  // Process the webhook asynchronously
  handleWebhook(req, res)
    .then(() => {
      // Respond immediately to GitHub to avoid timeout
      res.status(200).send('Event received');
    })
    .catch((error) => {
      console.error('Error processing webhook:', error);
      res.status(500).send('Internal server error');
    });
});

const PORT = config.port;
app.listen(PORT, () => {
  console.log(`CheckAgain server listening on port ${PORT}`);
});