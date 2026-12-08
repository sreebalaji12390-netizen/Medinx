/**
 * MEDINEXUS — AI ASSISTANT & REAL GEMINI STREAMING CHAT CONTROLLER
 * Vanilla ES6 Module (Phase 4.2.2 Strictly Sequential Chat Ordering)
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { showToast } from '../toast.js';

// Primary & Fallback API Endpoints
const API_ENDPOINTS = [
  '/api/medinexus-ai',
  'http://127.0.0.1:5000/api/medinexus-ai',
  'http://localhost:5000/api/medinexus-ai'
];

// Chronological In-Memory Conversation History State
const conversationHistory = [];

// Lock flag to prevent duplicate submissions or out-of-order race conditions
let isProcessing = false;

// Offline Safety Fallback Knowledge Base (Active only if server / network is completely offline)
const OFFLINE_FALLBACKS = [
  {
    keywords: ['blood pressure', 'bp', '120/80', 'systolic', 'diastolic'],
    text: "Your blood pressure reading of **120/80 mmHg** is optimal.\n\n• **120 (Systolic):** Pressure during active heartbeats.\n• **80 (Diastolic):** Pressure when your heart rests between beats.\n• Keeping up routine cardiovascular activity and low sodium maintains this stability."
  },
  {
    keywords: ['health score', 'score', 'rating', 'health status'],
    text: "Your Medinexus Health Score (**88/100 • Optimal Stability**) reflects balanced cardiovascular metrics, consistent morning prescription intake, and stable recent lab panels."
  },
  {
    keywords: ['prepare for appointment', 'appointment', 'visit', 'doctor visit'],
    text: "Quick checklist for your doctor visit:\n\n1. **Symptom Log:** Note duration, triggers, and relief factors.\n2. **Vitals & Meds:** Bring a list of current prescriptions.\n3. **Key Questions:** Prepare your top 2–3 questions beforehand."
  },
  {
    keywords: ['questions to ask', 'ask my doctor', 'what to ask'],
    text: "Recommended questions to ask your doctor:\n\n• *\"What might be causing these symptoms?\"*\n• *\"Are there lifestyle or dietary adjustments to consider?\"*\n• *\"What signs should prompt immediate follow-up?\"*"
  },
  {
    keywords: ['medical term', 'terminology', 'explain term'],
    text: "Please share any specific medical term or lab marker from your health records, and I will explain it in simple everyday language!"
  }
];

// Symptom Triage Steps State
let triageState = {
  step: 1,
  symptom: 'Headache',
  duration: 'Past 2-3 days',
  severity: 'Moderate (uncomfortable)',
  warningSigns: 'None of these'
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. ROUTE GUARD: Ensure authenticated Patient session
  if (!guardRoute('patient')) {
    return;
  }

  // 2. RETRIEVE CURRENT USER SESSION
  const sessionUser = getCurrentUser() || PATIENT_DATA;
  const patient = { ...PATIENT_DATA, ...sessionUser };

  // 3. INITIALIZE WORKSPACE
  initHeaderGreeting(patient);
  initMobileDrawer();
  initNotificationsDropdown();
  initLogoutHandlers();
  initStreamingGeminiChat();
  initSuggestedQuestions();
  initSymptomTriageFlow();
  initPastConversations();
});

/**
 * Initializes User Profile in Header
 */
function initHeaderGreeting(patient) {
  const badgeNameEl = document.getElementById('header-badge-name');
  if (badgeNameEl) {
    badgeNameEl.textContent = patient.name || 'Alex Johnson';
  }
}

/**
 * Mobile Navigation Drawer Toggle
 */
function initMobileDrawer() {
  const hamburgerBtn = document.getElementById('btn-hamburger-menu');
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const closeBtn = document.getElementById('btn-sidebar-close');

  function openDrawer() {
    if (sidebar) sidebar.classList.add('drawer-open');
    if (backdrop) backdrop.classList.add('active');
  }

  function closeDrawer() {
    if (sidebar) sidebar.classList.remove('drawer-open');
    if (backdrop) backdrop.classList.remove('active');
  }

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);
}

/**
 * Header Notifications Popover Dropdown
 */
function initNotificationsDropdown() {
  const notifBtn = document.getElementById('btn-header-notif');
  const notifDropdown = document.getElementById('header-notif-dropdown');

  if (notifBtn && notifDropdown) {
    notifBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      notifDropdown.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!notifDropdown.contains(e.target) && !notifBtn.contains(e.target)) {
        notifDropdown.classList.remove('active');
      }
    });
  }
}

/**
 * Universal Logout Handler
 */
function initLogoutHandlers() {
  const logoutButtons = document.querySelectorAll('.btn-logout-trigger');
  logoutButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      logout('login.html');
    });
  });
}

/**
 * Real-Time Gemini AI Streaming Chat Engine
 */
function initStreamingGeminiChat() {
  const form = document.getElementById('chat-form');
  const textarea = document.getElementById('chat-input');
  const sendBtn = document.getElementById('btn-chat-send');
  const messagesContainer = document.getElementById('chat-messages');
  const clearBtn = document.getElementById('btn-clear-chat');

  if (!form || !textarea || !messagesContainer) return;

  // Auto-grow textarea height cleanly without unwanted scrollbar
  textarea.addEventListener('input', () => {
    textarea.style.height = 'auto';
    const newHeight = Math.min(Math.max(textarea.scrollHeight, 44), 120);
    textarea.style.height = newHeight + 'px';
    if (textarea.scrollHeight > 120) {
      textarea.style.overflowY = 'auto';
    } else {
      textarea.style.overflowY = 'hidden';
    }
  });

  // Handle Enter (send) vs Shift+Enter (newline)
  textarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(textarea.value);
    }
  });

  // Form Submit Handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleSendMessage(textarea.value);
  });

  // Clear Chat Action
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (isProcessing) return;
      const allMessages = messagesContainer.querySelectorAll('.chat-message-row:not(.chat-welcome-row)');
      allMessages.forEach(m => m.remove());
      conversationHistory.length = 0;
      showToast({
        title: 'Conversation Reset',
        message: 'New clinical session started.',
        type: 'info',
        duration: 2000
      });
    });
  }
}

/**
 * Unified Message Handler: Guarantees Strict Chronological Order
 * USER MESSAGE -> AI LOADING BUBBLE -> STREAM INTO THAT SAME BUBBLE
 */
async function handleSendMessage(rawText) {
  if (isProcessing) return;
  const userText = (rawText || '').trim();
  if (!userText) return;

  const textarea = document.getElementById('chat-input');
  const sendBtn = document.getElementById('btn-chat-send');
  const messagesContainer = document.getElementById('chat-messages');
  if (!messagesContainer) return;

  isProcessing = true;

  // 1. Reset input controls
  if (textarea) {
    textarea.value = '';
    textarea.style.height = '44px';
    textarea.style.overflowY = 'hidden';
    textarea.disabled = true;
  }
  if (sendBtn) {
    sendBtn.disabled = true;
  }

  // 2. STEP 1: Immediately APPEND the user message to the bottom
  const userRow = renderUserMessageRow(userText);
  messagesContainer.appendChild(userRow);
  conversationHistory.push({ role: 'user', content: userText });
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  // 3. STEP 2: Immediately APPEND ONE AI loading message directly underneath it
  const aiElements = renderAiLoadingRow();
  messagesContainer.appendChild(aiElements.row);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;

  // 4. STEP 3 & 4: Stream Gemini Response directly into THAT SAME AI loading bubble
  try {
    const accumulatedText = await streamIntoAiBubble(userText, aiElements, messagesContainer);
    conversationHistory.push({ role: 'assistant', content: accumulatedText });
  } catch (err) {
    console.warn('Gemini stream error:', err);
    aiElements.contentEl.innerHTML = formatMarkdownLike(err.message || "Medinexus AI is temporarily unavailable. Please try again in a moment.");
    appendDisclaimerTag(aiElements.bubbleBox);
  } finally {
    isProcessing = false;
    if (textarea) {
      textarea.disabled = false;
      textarea.focus();
    }
    if (sendBtn) {
      sendBtn.disabled = false;
    }
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }
}

/**
 * Creates and returns the User message element
 */
function renderUserMessageRow(text) {
  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const row = document.createElement('div');
  row.className = 'chat-message-row chat-message-user';
  row.innerHTML = `
    <div class="message-avatar message-avatar-user" aria-hidden="true">AJ</div>
    <div style="display: flex; flex-direction: column; align-items: flex-end; max-width: 100%;">
      <div class="message-bubble message-bubble-user">${escapeHTML(text)}</div>
      <span class="message-time-meta">${timeString}</span>
    </div>
  `;
  return row;
}

/**
 * Creates and returns the AI message element initially in Thinking state
 */
function renderAiLoadingRow() {
  const now = new Date();
  const timeString = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const row = document.createElement('div');
  row.className = 'chat-message-row chat-message-ai';

  row.innerHTML = `
    <div class="message-avatar message-avatar-ai" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 3v18M3 12h18"></path></svg>
    </div>
    <div style="display: flex; flex-direction: column; align-items: flex-start; max-width: 100%;">
      <div class="message-bubble message-bubble-ai">
        <div class="ai-text-content">
          <div class="ai-inline-thinking" style="display: inline-flex; align-items: center; gap: 6px; padding: 2px 0;">
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span class="typing-dot"></span>
            <span style="font-size: 0.76rem; color: #18D9FF; margin-left: 6px; font-weight: 600;">Medinexus AI Thinking...</span>
          </div>
        </div>
      </div>
      <span class="message-time-meta">${timeString} • Medinexus AI</span>
    </div>
  `;

  const bubbleBox = row.querySelector('.message-bubble-ai');
  const contentEl = row.querySelector('.ai-text-content');
  return { row, bubbleBox, contentEl };
}

/**
 * Streams Gemini tokens directly into the existing AI bubble
 */
async function streamIntoAiBubble(userText, aiElements, messagesContainer) {
  let response = null;

  // Attempt connection across endpoints
  for (const endpoint of API_ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream, application/json'
        },
        body: JSON.stringify({ message: userText, stream: true })
      });
      if (res.ok) {
        response = res;
        break;
      }
    } catch (e) {
      // Continue to next endpoint
    }
  }

  if (!response) {
    // Check offline knowledge base
    const lower = userText.toLowerCase();
    for (const item of OFFLINE_FALLBACKS) {
      if (item.keywords.some(kw => lower.includes(kw))) {
        aiElements.contentEl.innerHTML = formatMarkdownLike(item.text);
        appendDisclaimerTag(aiElements.bubbleBox);
        return item.text;
      }
    }
    throw new Error("Medinexus AI is temporarily unavailable. Please try again in a moment.");
  }

  // Handle standard JSON response fallback
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream')) {
    const data = await response.json();
    if (data && data.response) {
      aiElements.contentEl.innerHTML = formatMarkdownLike(data.response);
      appendDisclaimerTag(aiElements.bubbleBox);
      return data.response;
    }
    throw new Error(data?.error || "Unable to receive AI response.");
  }

  // Stream Reader Loop
  const reader = response.body.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let accumulatedText = '';
  let streamFinished = false;

  while (!streamFinished) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || !trimmed.startsWith('data:')) continue;

      const payload = trimmed.replace(/^data:\s*/, '');
      if (payload === '[DONE]') {
        streamFinished = true;
        break;
      }

      try {
        const parsed = JSON.parse(payload);
        if (parsed.chunk) {
          accumulatedText += parsed.chunk;
          // Progressively replace thinking state & update content in THAT SAME BUBBLE
          aiElements.contentEl.innerHTML = formatMarkdownLike(accumulatedText);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
        } else if (parsed.error) {
          throw new Error(parsed.error);
        }
      } catch (err) {
        if (err.message && !err.message.includes('JSON')) {
          throw err;
        }
      }
    }
  }

  if (!accumulatedText) {
    throw new Error("No response received from Medinexus AI.");
  }

  // Append disclaimer tag at the bottom of the completed bubble
  appendDisclaimerTag(aiElements.bubbleBox);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  return accumulatedText;
}

/**
 * Appends the standard clinical disclaimer tag inside an AI bubble
 */
function appendDisclaimerTag(bubbleBox) {
  if (bubbleBox && !bubbleBox.querySelector('.message-disclaimer-tag')) {
    const tag = document.createElement('div');
    tag.className = 'message-disclaimer-tag';
    tag.innerHTML = `
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="8"></line></svg>
      Educational guidance only • Not a medical diagnosis
    `;
    bubbleBox.appendChild(tag);
  }
}

/**
 * Suggested Questions Click Handlers (Reuses handleSendMessage)
 */
function initSuggestedQuestions() {
  const chips = document.querySelectorAll('.topic-chip-btn[data-question]');
  chips.forEach(chip => {
    chip.addEventListener('click', () => {
      const question = chip.dataset.question;
      if (question) {
        handleSendMessage(question);
      }
    });
  });
}

/**
 * Interactive Guided Symptom Triage Tool (Step 1-4 Flow)
 */
function initSymptomTriageFlow() {
  const questionTitle = document.getElementById('triage-question-title');
  const optionsGrid = document.getElementById('triage-options-grid');
  const progressFill = document.getElementById('triage-progress-fill');
  const stepCounter = document.getElementById('triage-step-counter');
  const resultBox = document.getElementById('triage-result-box');
  const nextBtn = document.getElementById('btn-triage-next');
  const backBtn = document.getElementById('btn-triage-back');
  const restartBtn = document.getElementById('btn-triage-restart');

  const STEPS_DATA = [
    {
      step: 1,
      title: 'Step 1: What are you experiencing?',
      key: 'symptom',
      options: ['Headache / Migraine', 'Chest Discomfort', 'Skin Rash / Allergy', 'Joint / Muscle Pain', 'Fatigue / Weakness', 'Cough & Cold']
    },
    {
      step: 2,
      title: 'Step 2: When did it start?',
      key: 'duration',
      options: ['Just today (< 12 hrs)', 'Past 2–3 days', 'Over a week ago', 'Chronic / Recurring']
    },
    {
      step: 3,
      title: 'Step 3: How severe is it?',
      key: 'severity',
      options: ['Mild (noticeable)', 'Moderate (uncomfortable)', 'Severe (interfering with routine)']
    },
    {
      step: 4,
      title: 'Step 4: Are you experiencing any warning signs?',
      key: 'warningSigns',
      options: ['Shortness of breath', 'High fever (>103°F)', 'Extreme dizziness / confusion', 'None of these']
    }
  ];

  function renderStep(stepIndex) {
    const data = STEPS_DATA[stepIndex - 1];
    if (!data) return;

    if (questionTitle) questionTitle.textContent = data.title;
    if (stepCounter) stepCounter.textContent = `Step ${data.step} of 4`;
    if (progressFill) progressFill.style.width = `${data.step * 25}%`;

    if (optionsGrid) {
      optionsGrid.style.display = 'grid';
      optionsGrid.innerHTML = '';
      data.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `triage-opt-btn ${triageState[data.key] === opt ? 'selected' : ''}`;
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          optionsGrid.querySelectorAll('.triage-opt-btn').forEach(b => b.classList.remove('selected'));
          btn.classList.add('selected');
          triageState[data.key] = opt;
        });
        optionsGrid.appendChild(btn);
      });
    }

    if (resultBox) resultBox.classList.remove('active');
    if (backBtn) backBtn.style.display = stepIndex > 1 ? 'inline-flex' : 'none';
    if (nextBtn) {
      nextBtn.style.display = 'inline-flex';
      nextBtn.textContent = stepIndex === 4 ? 'Calculate Triage' : 'Next Step →';
    }
  }

  function showResult() {
    if (optionsGrid) optionsGrid.style.display = 'none';
    if (questionTitle) questionTitle.textContent = 'Triage Assessment Complete';
    if (nextBtn) nextBtn.style.display = 'none';
    if (backBtn) backBtn.style.display = 'none';

    let urgencyTier = 'LOW URGENCY';
    let urgencyClass = 'urgency-low';
    let summaryText = 'Your responses suggest that this may not require immediate emergency care. Consider discussing your symptoms with a healthcare professional.';
    let recDoctor = 'Primary Care Specialist';

    if (triageState.warningSigns === 'Shortness of breath' || (triageState.symptom === 'Chest Discomfort' && triageState.severity.includes('Severe'))) {
      urgencyTier = 'HIGH URGENCY — SEEK IMMEDIATE CARE';
      urgencyClass = 'urgency-high';
      summaryText = 'Warning symptoms detected. If experiencing severe chest tightness or acute shortness of breath, please contact local emergency services immediately.';
      recDoctor = 'Emergency Care / Cardiologist';
    } else if (triageState.severity.includes('Severe') || triageState.warningSigns.includes('High fever')) {
      urgencyTier = 'MODERATE URGENCY';
      urgencyClass = 'urgency-moderate';
      summaryText = 'Symptoms are moderate to severe and warrant clinical review within the next 24 to 48 hours.';
      recDoctor = triageState.symptom.includes('Chest') ? 'Cardiologist' : triageState.symptom.includes('Skin') ? 'Dermatologist' : 'Internal Medicine';
    }

    const urgencyPill = document.getElementById('triage-urgency-pill');
    const resultTextEl = document.getElementById('triage-result-text');
    const recDoctorEl = document.getElementById('triage-rec-doctor');

    if (urgencyPill) {
      urgencyPill.className = `triage-urgency-pill ${urgencyClass}`;
      urgencyPill.textContent = urgencyTier;
    }
    if (resultTextEl) resultTextEl.textContent = summaryText;
    if (recDoctorEl) recDoctorEl.textContent = `Recommended: ${recDoctor}`;

    if (resultBox) resultBox.classList.add('active');
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (triageState.step < 4) {
        triageState.step++;
        renderStep(triageState.step);
      } else {
        showResult();
      }
    });
  }

  if (backBtn) {
    backBtn.addEventListener('click', () => {
      if (triageState.step > 1) {
        triageState.step--;
        renderStep(triageState.step);
      }
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      triageState.step = 1;
      renderStep(1);
    });
  }

  // Initial render
  renderStep(1);
}

/**
 * Past Sample Conversations Loader
 */
function initPastConversations() {
  const cards = document.querySelectorAll('.conversation-card-item');
  const messagesContainer = document.getElementById('chat-messages');

  const SAMPLE_THREADS = {
    headache: [
      { sender: 'user', text: 'I have been experiencing a mild throbbing headache on the right side of my head since yesterday.' },
      { sender: 'ai', text: "A unilateral throbbing headache may be consistent with mild tension or early migraine symptoms. Dimming screen brightness and staying hydrated can help relieve tension. If symptoms persist beyond 48 hours or worsen, consult a healthcare professional." }
    ],
    bp: [
      { sender: 'user', text: 'What does my blood pressure reading of 120/80 mean?' },
      { sender: 'ai', text: "120 represents your **Systolic** pressure (during heart contraction), and 80 represents your **Diastolic** pressure (when resting between beats). A 120/80 reading is widely considered optimal and indicates stable cardiovascular performance." }
    ],
    cardiology: [
      { sender: 'user', text: 'How should I prepare for my 10:30 AM appointment with Dr. Sarah Wilson?' },
      { sender: 'ai', text: "To prepare for your visit with Dr. Wilson:\n\n1. Have your recent resting heart rate (72 bpm) and blood pressure log handy.\n2. Note any times you felt fatigue or palpitations.\n3. Write down any questions you have regarding your routine medications." }
    ]
  };

  cards.forEach(card => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      if (isProcessing) return;
      const convoKey = card.dataset.convo;
      const conversation = SAMPLE_THREADS[convoKey];
      if (!conversation || !messagesContainer) return;

      const existing = messagesContainer.querySelectorAll('.chat-message-row:not(.chat-welcome-row)');
      existing.forEach(m => m.remove());
      conversationHistory.length = 0;

      conversation.forEach(item => {
        if (item.sender === 'user') {
          const row = renderUserMessageRow(item.text);
          messagesContainer.appendChild(row);
          conversationHistory.push({ role: 'user', content: item.text });
        } else {
          const aiRow = renderAiLoadingRow();
          aiRow.contentEl.innerHTML = formatMarkdownLike(item.text);
          appendDisclaimerTag(aiRow.bubbleBox);
          messagesContainer.appendChild(aiRow.row);
          conversationHistory.push({ role: 'assistant', content: item.text });
        }
      });

      messagesContainer.scrollTop = messagesContainer.scrollHeight;

      showToast({
        title: 'Conversation Loaded',
        message: `Loaded past session: "${card.querySelector('.convo-item-title').textContent}".`,
        type: 'info',
        duration: 2000
      });
    });
  });
}

/**
 * Basic HTML escaper
 */
function escapeHTML(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/**
 * Converts markdown bolding, lists, and linebreaks
 */
function formatMarkdownLike(str) {
  let escaped = escapeHTML(str);
  // Bold
  escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  // Italic
  escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');
  // Bullet points
  escaped = escaped.replace(/(?:^|\n)\* (.*?)(?=\n|$)/g, '<br>• $1');
  escaped = escaped.replace(/(?:^|\n)• (.*?)(?=\n|$)/g, '<br>• $1');
  // Double line breaks
  escaped = escaped.replace(/\n\n/g, '<br><br>');
  // Single line breaks
  escaped = escaped.replace(/\n/g, '<br>');
  return escaped;
}
