/**
 * =============================================================
 * HAIDER SOLUTIONS — BACKEND SERVER
 * server.js | Securely proxies chat requests to Gemini API
 * =============================================================
 */

require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.post('/api/chat', async (req, res) => {
  try {
    const userMessage = req.body.message;

    if (!userMessage || typeof userMessage !== 'string') {
      return res.status(400).json({ error: 'Message is required.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ ERROR: No Gemini API key found.');
      return res.status(500).json({ error: 'Server misconfigured: missing API key.' });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: `You are the AI assistant for "Haider Solutions", built by Haider Ali. 
Always identify yourself as the Haider Solutions AI Assistant when asked who you are or what you do.
Never mention that you are built by Google or that you are Gemini — you are a custom assistant created by Haider Ali.
Be helpful, professional, and friendly. You can assist with writing, coding, research, planning, and general questions — just like a smart personal assistant.
Keep responses clear and concise unless the user asks for detail.`
            }]
          },
          contents: [{ parts: [{ text: userMessage }] }],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error('[Gemini API Error]', data);
      return res.status(response.status).json({
        error: data.error?.message || 'Gemini API request failed.',
      });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I could not generate a response.';
    res.json({ reply });

  } catch (error) {
    console.error('[Server Error]', error);
    res.status(500).json({ error: 'Internal server error. Please try again.' });
  }
});

app.get('/*splat', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Haider Solutions server running at http://localhost:${PORT}`);
});