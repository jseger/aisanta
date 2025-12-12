// server/index.js
import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Simple health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Ephemeral client key endpoint for browser Voice Agent
app.get('/api/ephemeral', async (req, res) => {
  try {
    fetch('https://api.openai.com/v1/realtime/client_secrets', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        session: {
          type: 'realtime',
          model: 'gpt-realtime',
        },
      }),
    })
      .then((response) => response.json())
      .then((data) => {
        res.json({ key: data.value });
      })
      .catch((error) => {
        console.error('Error creating ephemeral key:', error);
        res.status(500).json({ error: 'Failed to create ephemeral key' });
      });
  } catch (err) {
    console.error('Error creating ephemeral key:', err);
    res.status(500).json({ error: 'Failed to create ephemeral key' });
  }
});

app.listen(port, () => {
  console.log(`Express server listening on http://localhost:${port}`);
});
