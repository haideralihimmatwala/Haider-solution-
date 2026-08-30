/**
 * =============================================================
 * HAIDER SOLUTIONS — AI CHATBOT
 * script.js  |  Chat logic — ES6+ modular, well-commented
 * =============================================================
 *
 * Modules:
 *   1. DOM References
 *   2. State
 *   3. Utility helpers
 *   4. getAIResponse()   ← STUB — replace with real API here
 *   5. UI rendering      (appendMessage, showTypingIndicator, etc.)
 *   6. Event handlers
 *   7. Initialisation
 */

'use strict';

/* =============================================================
   1. DOM REFERENCES
   Grabbed once on DOMContentLoaded — not queried repeatedly.
   ============================================================= */
const DOM = {
  chatWindow:   null,  // populated in init()
  userInput:    null,
  sendBtn:      null,
  welcomeCard:  null,
  chips:        null,
};

/* =============================================================
   2. STATE
   ============================================================= */
const state = {
  /** Whether the AI is currently generating a response */
  isLoading: false,

  /** Reference to the currently visible typing indicator row element */
  typingIndicatorRow: null,

  /** Message counter — used for unique IDs */
  messageCount: 0,
};

/* =============================================================
   3. UTILITY HELPERS
   ============================================================= */

/**
 * Returns a formatted timestamp string for the current time.
 * @returns {string} e.g. "3:42 PM"
 */
function getTimestamp() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Scrolls the chat window to the very bottom smoothly.
 */
function scrollToBottom() {
  DOM.chatWindow.scrollTo({
    top: DOM.chatWindow.scrollHeight,
    behavior: 'smooth',
  });
}

/**
 * Auto-resizes the textarea height to fit its content, up to max-height
 * defined in CSS. Resets to single row when empty.
 */
function autoResizeTextarea() {
  const ta = DOM.userInput;
  ta.style.height = 'auto';            // reset first
  ta.style.height = `${ta.scrollHeight}px`; // grow to fit
}

/**
 * Enables or disables the send button based on whether there is input text.
 */
function updateSendButton() {
  const hasText = DOM.userInput.value.trim().length > 0;
  DOM.sendBtn.disabled = !hasText || state.isLoading;
}

/**
 * Hides the welcome card (called once the first real message is sent).
 */
function hideWelcomeCard() {
  if (DOM.welcomeCard && DOM.welcomeCard.parentNode) {
    DOM.welcomeCard.style.animation = 'none';
    DOM.welcomeCard.style.opacity  = '0';
    DOM.welcomeCard.style.transition = 'opacity 0.3s ease';
    setTimeout(() => {
      if (DOM.welcomeCard.parentNode) {
        DOM.welcomeCard.parentNode.removeChild(DOM.welcomeCard);
      }
    }, 300);
  }
}

/* =============================================================
   4. AI RESPONSE — CLAUDE API (via backend proxy)
   =============================================================
   Sends the user's message to the Express backend at /api/chat,
   which securely forwards it to the Anthropic Claude API.

   To swap AI providers in the future, only server.js needs to
   change — this function's interface (Promise<string>) stays the same.
 */

/**
 * Sends the user's message to the backend and returns Claude's reply.
 *
 * @param {string} userMessage - The message typed by the user.
 * @returns {Promise<string>} The AI's response text.
 * @throws {Error} If the network request fails or the server returns an error.
 */
async function getAIResponse(userMessage) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: userMessage }),
  });

  // Parse the JSON body regardless of status (error bodies are also JSON)
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Surface the server's error message in the chat UI
    throw new Error(data.error || `Server responded with status ${response.status}`);
  }

  return data.reply;
}

/* =============================================================
   5. UI RENDERING
   ============================================================= */

/**
 * Creates and appends a message bubble row to the chat window.
 *
 * @param {string} text   - The message content.
 * @param {'user'|'ai'}  sender - Who sent the message.
 */
function appendMessage(text, sender) {
  state.messageCount += 1;
  const id = `msg-${state.messageCount}`;
  const isUser = sender === 'user';

  // --- Build the row ---
  const row = document.createElement('div');
  row.classList.add('msg-row', isUser ? 'msg-row--user' : 'msg-row--ai');
  row.setAttribute('id', id);
  row.setAttribute('role', 'listitem');

  // --- Avatar ---
  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar', isUser ? 'msg-avatar--user' : 'msg-avatar--ai');
  avatar.setAttribute('aria-hidden', 'true');

  if (isUser) {
    // User initials avatar
    avatar.textContent = 'U';
  } else {
    // AI logo avatar (small SVG)
    avatar.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" width="18" height="18">
        <path d="M16 2L28 9V23L16 30L4 23V9L16 2Z"
          stroke="url(#aGrad${id})" stroke-width="1.5" fill="rgba(124,58,237,0.15)"/>
        <path d="M11 10V22M21 10V22M11 16H21"
          stroke="url(#aGrad${id})" stroke-width="2" stroke-linecap="round"/>
        <defs>
          <linearGradient id="aGrad${id}" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#7c3aed"/>
            <stop offset="100%" stop-color="#06b6d4"/>
          </linearGradient>
        </defs>
      </svg>`;
  }

  // --- Bubble content wrapper (bubble + timestamp) ---
  const contentWrapper = document.createElement('div');
  contentWrapper.style.display = 'flex';
  contentWrapper.style.flexDirection = 'column';
  contentWrapper.style.gap = '3px';
  contentWrapper.style.maxWidth = '100%';

  // --- Bubble ---
  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble', isUser ? 'msg-bubble--user' : 'msg-bubble--ai');
  bubble.setAttribute('aria-label', `${isUser ? 'You' : 'AI'}: ${text}`);
  bubble.textContent = text;

  // --- Timestamp ---
  const time = document.createElement('span');
  time.classList.add('msg-time');
  time.setAttribute('aria-hidden', 'true');
  time.textContent = getTimestamp();

  // --- Assemble ---
  contentWrapper.appendChild(bubble);
  contentWrapper.appendChild(time);

  row.appendChild(avatar);
  row.appendChild(contentWrapper);

  DOM.chatWindow.appendChild(row);

  // Scroll after a brief paint tick so the element is in the DOM
  requestAnimationFrame(scrollToBottom);
}

/**
 * Shows the AI typing indicator inside a glass bubble.
 */
function showTypingIndicator() {
  const row = document.createElement('div');
  row.classList.add('msg-row', 'msg-row--ai');
  row.setAttribute('id', 'typing-indicator-row');
  row.setAttribute('aria-label', 'AI is typing');
  row.setAttribute('aria-live', 'polite');

  // AI avatar
  const avatar = document.createElement('div');
  avatar.classList.add('msg-avatar', 'msg-avatar--ai');
  avatar.setAttribute('aria-hidden', 'true');
  avatar.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" width="18" height="18">
      <path d="M16 2L28 9V23L16 30L4 23V9L16 2Z"
        stroke="url(#tGrad)" stroke-width="1.5" fill="rgba(124,58,237,0.15)"/>
      <path d="M11 10V22M21 10V22M11 16H21"
        stroke="url(#tGrad)" stroke-width="2" stroke-linecap="round"/>
      <defs>
        <linearGradient id="tGrad" x1="4" y1="2" x2="28" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#7c3aed"/>
          <stop offset="100%" stop-color="#06b6d4"/>
        </linearGradient>
      </defs>
    </svg>`;

  // Typing bubble with three animated dots
  const bubble = document.createElement('div');
  bubble.classList.add('msg-bubble', 'msg-bubble--ai');
  bubble.innerHTML = `
    <div class="typing-indicator" aria-hidden="true">
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
      <span class="typing-dot"></span>
    </div>`;

  row.appendChild(avatar);
  row.appendChild(bubble);

  DOM.chatWindow.appendChild(row);
  state.typingIndicatorRow = row;

  requestAnimationFrame(scrollToBottom);
}

/**
 * Removes the typing indicator from the chat window.
 */
function hideTypingIndicator() {
  if (state.typingIndicatorRow && state.typingIndicatorRow.parentNode) {
    state.typingIndicatorRow.parentNode.removeChild(state.typingIndicatorRow);
    state.typingIndicatorRow = null;
  }
}

/* =============================================================
   6. EVENT HANDLERS
   ============================================================= */

/**
 * Main send handler — orchestrates the full message flow.
 * Called when the user clicks Send or presses Enter.
 */
async function handleSend() {
  const text = DOM.userInput.value.trim();

  // Guard: no empty messages, no double-sends while loading
  if (!text || state.isLoading) return;

  // Hide welcome card on first real message
  hideWelcomeCard();

  // 1. Clear input + reset height
  DOM.userInput.value = '';
  autoResizeTextarea();
  updateSendButton();

  // 2. Show user bubble
  appendMessage(text, 'user');

  // 3. Lock UI while waiting for AI response
  state.isLoading = true;
  DOM.sendBtn.disabled = true;
  DOM.userInput.disabled = true;

  // 4. Show typing indicator
  showTypingIndicator();

  try {
    // 5. Fetch AI response (stub or real API)
    const response = await getAIResponse(text);

    // 6. Hide typing indicator
    hideTypingIndicator();

    // 7. Show AI response bubble
    appendMessage(response, 'ai');
  } catch (error) {
    // Handle errors gracefully
    hideTypingIndicator();
    appendMessage(
      `⚠️ Something went wrong: ${error.message || 'Unable to get a response. Please try again.'}`,
      'ai'
    );
    console.error('[Haider Solutions] getAIResponse error:', error);
  } finally {
    // 8. Unlock UI
    state.isLoading = false;
    DOM.userInput.disabled = false;
    DOM.userInput.focus();
    updateSendButton();
  }
}

/**
 * Handles clicking a suggestion chip — populates the input and sends.
 * @param {Event} e - The click event.
 */
function handleChipClick(e) {
  const chip = e.target.closest('.chip');
  if (!chip) return;

  const chipText = chip.getAttribute('data-text') || chip.textContent.trim();
  DOM.userInput.value = chipText;
  autoResizeTextarea();
  updateSendButton();
  handleSend();
}

/* =============================================================
   7. INITIALISATION
   ============================================================= */

/**
 * Boot function — runs once the DOM is fully loaded.
 * Grabs DOM refs and wires up all event listeners.
 */
function init() {
  // Populate DOM references
  DOM.chatWindow  = document.getElementById('chat-window');
  DOM.userInput   = document.getElementById('user-input');
  DOM.sendBtn     = document.getElementById('send-btn');
  DOM.welcomeCard = document.getElementById('welcome-card');
  DOM.chips       = document.getElementById('suggestion-chips');

  // --- Event: Send button click ---
  DOM.sendBtn.addEventListener('click', handleSend);

  // --- Event: Enter key to send (Shift+Enter = new line) ---
  DOM.userInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // prevent newline
      handleSend();
    }
  });

  // --- Event: Auto-resize textarea on input ---
  DOM.userInput.addEventListener('input', () => {
    autoResizeTextarea();
    updateSendButton();
  });

  // --- Event: Suggestion chip clicks (event delegation) ---
  if (DOM.chips) {
    DOM.chips.addEventListener('click', handleChipClick);
  }

  // Initial state: send button disabled (empty input)
  updateSendButton();

  // Focus input on load
  DOM.userInput.focus();

  console.info('[Haider Solutions] Chatbot initialised. Ready for conversations.');
}

// Run init when DOM is ready
document.addEventListener('DOMContentLoaded', init);
