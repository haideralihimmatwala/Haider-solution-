# Haider Solutions — AI Chatbot

A professional AI chatbot powered by **Claude (Anthropic)**, built with a Node.js + Express backend and a pure HTML/CSS/JS frontend.

---

## 📁 Project Structure

```
AI Chatbot/
├── server.js     — Express backend: secure Claude API proxy
├── package.json  — Node.js dependencies and scripts
├── .env          — Your API key (never committed to git) ← YOU EDIT THIS
├── .gitignore    — Excludes .env and node_modules
├── index.html    — Frontend app shell
├── style.css     — Dark glassmorphism design system
├── script.js     — Chat UI logic
└── README.md     — This file
```

---

## 🚀 Quick Start (3 steps)

### Step 1 — Get an Anthropic API Key

1. Go to **[console.anthropic.com/settings/keys](https://console.anthropic.com/settings/keys)**
2. Sign in or create a free account
3. Click **"Create Key"** and copy the key (starts with `sk-ant-...`)

### Step 2 — Add your API key to `.env`

Open the `.env` file in your project folder and replace the placeholder:

```dotenv
# Before
ANTHROPIC_API_KEY=your_api_key_here

# After
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxx
```

> ⚠️ **Keep this file private.** It is already listed in `.gitignore` so it will never be pushed to GitHub.

### Step 3 — Install dependencies and start the server

Open a terminal in the project folder and run:

```bash
# Install Node.js packages (one-time setup)
npm install

# Start the server
npm run dev
```

You should see:

```
╔══════════════════════════════════════════╗
║   Haider Solutions — AI Chatbot Server   ║
╚══════════════════════════════════════════╝

✅  Server running at:  http://localhost:3001
🤖  Model:             claude-sonnet-4-6
🔑  API key:           ✔ loaded
```

Now open **[http://localhost:3001](http://localhost:3001)** in your browser — the chatbot is live!

---

## 🔁 Running the Project Daily

After the first setup, you only need:

```bash
npm run dev
```

Then visit `http://localhost:3001`.

---

## 🛠️ npm Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start server with auto-restart on file changes (development) |
| `npm start` | Start server without auto-restart (production) |

---

## 🤖 How It Works

```
Browser (script.js)
    │
    │  POST /api/chat  { message: "Hello!" }
    ▼
Express Server (server.js)              ← API key lives here only
    │
    │  Anthropic SDK → claude-sonnet-4-6
    ▼
Claude AI  →  { reply: "Hello! How can I help?" }
    │
    ▼
Browser renders reply as AI bubble
```

The frontend **never** sees your API key — it only talks to your local Express server.

---

## ⚙️ Configuration

All configuration is in two places:

**`.env`** — secrets and environment-specific settings:
```dotenv
ANTHROPIC_API_KEY=sk-ant-...   # Your Anthropic key
PORT=3001                       # Change if 3001 is in use
```

**`server.js`** — app-level settings (top of file):
```js
const CLAUDE_MODEL  = 'claude-sonnet-4-6';  // Change model here
const MAX_TOKENS    = 1024;                 // Adjust response length
const SYSTEM_PROMPT = `...`;               // Edit Claude's persona here
```

---

## 🌐 Browser Compatibility

Works in all modern browsers:
Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

---

## 🔧 Troubleshooting

| Problem | Fix |
|---|---|
| `⚠ API key NOT SET` in terminal | Check `.env` — key must not be the placeholder |
| `401 Invalid API key` in chat | Your key is wrong or expired — generate a new one |
| `429 Rate limit` in chat | You've hit Anthropic's rate limit — wait and retry |
| Port 3001 already in use | Change `PORT=3001` to another port in `.env` |
| `Cannot find module 'express'` | Run `npm install` first |

---

## 📝 License

MIT — free to use and modify.
