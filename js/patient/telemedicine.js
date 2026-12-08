/**
 * MEDINEXUS — TELEMEDICINE CONTROLLER
 * Phase 4.7 — Virtual Doctor Consultation & Video Room Module
 */

import { authenticate, getStoredAuth, guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { DOCTORS_DATA } from '../doctors-data.js';
import { downloadConsultationSummary } from '../download.js';
import { initHeaderNotifications } from '../notifications.js';

// ============================================================
// DEMO CONSULTATION HISTORY DATA
// ============================================================
const DEMO_CONSULTATION_HISTORY = [
  {
    id: 'tele_hist_001',
    doctorName: 'Dr. Sarah Wilson',
    doctorSpecialty: 'Cardiology',
    doctorInitials: 'SW',
    avatarClass: 'av-cyan',
    date: 'Aug 28, 2026',
    time: '10:00 AM',
    duration: '18 mins 45 secs',
    type: 'Video Consultation (Encrypted)',
    status: 'Completed',
    notes: 'Discussed routine blood pressure tracking and Atorvastatin 20mg tolerance. Recommended continuing daily physical activity.',
  },
  {
    id: 'tele_hist_002',
    doctorName: 'Dr. Emily Carter',
    doctorSpecialty: 'Dermatology',
    doctorInitials: 'EC',
    avatarClass: 'av-rose',
    date: 'Aug 14, 2026',
    time: '02:30 PM',
    duration: '12 mins 10 secs',
    type: 'Video Consultation (Encrypted)',
    status: 'Completed',
    notes: 'Seasonal allergy skin review. Prescribed mild topical soothing lotion and advised on allergen avoidance.',
  },
  {
    id: 'tele_hist_003',
    doctorName: 'Dr. Michael Chen',
    doctorSpecialty: 'Neurology',
    doctorInitials: 'MC',
    avatarClass: 'av-violet',
    date: 'Jul 22, 2026',
    time: '11:15 AM',
    duration: '22 mins 30 secs',
    type: 'Video Consultation (Encrypted)',
    status: 'Completed',
    notes: 'Post-migraine evaluation. Screen time habits discussed; sleep hygiene optimization advised.',
  }
];

// ============================================================
// STATE
// ============================================================
let activeDoctor = DOCTORS_DATA[0]; // Default: Dr. Sarah Wilson
let activeAppointment = {
  id: 'apt_001',
  dateFormatted: 'Today',
  time: '04:00 PM',
  status: 'Confirmed',
  typeLabel: 'HD Video Call'
};

let sessionState = {
  isInCall: false,
  timerSeconds: 0,
  timerInterval: null,
  isMicOn: true,
  isCamOn: true,
  isSpeakerOn: true,
  isSideDockOpen: true,
  activeTab: 'chat',
  mediaStream: null,
  patientNotes: '',
  messages: []
};

// ============================================================
// DOM READY & INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Resilience: Auto-auth demo patient
  const auth = getStoredAuth();
  if (!auth || !auth.isAuthenticated) {
    authenticate('patient@medinexus.demo', 'patient123', 'patient');
  }
  if (!guardRoute('patient')) return;

  initHeaderProfile();
  initSidebar();
  resolveActiveDoctorFromUrl();
  initLobbyView();
  initRoomControls();
  initChatAndNotes();
  initSummaryActions();
  initModals();

  // If URL has ?autoJoin=true, jump directly into call
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('autoJoin') === 'true') {
    startConsultation();
  }
});

// ============================================================
// 1. HEADER PROFILE & SIDEBAR
// ============================================================
function initHeaderProfile() {
  const user = getCurrentUser() || PATIENT_DATA;
  const nameEl = document.getElementById('header-badge-name');
  const idEl   = document.getElementById('header-badge-id');

  if (nameEl) nameEl.textContent = user.name || PATIENT_DATA.name;
  if (idEl)   idEl.textContent   = user.id   || PATIENT_DATA.id;

  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      logout();
      window.location.href = 'login.html';
    });
  });

  initHeaderNotifications();
}

function initSidebar() {
  const hamburgerBtn = document.getElementById('btn-hamburger-menu');
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const closeBtn = document.getElementById('btn-sidebar-close');

  function openSidebar() {
    sidebar?.classList.add('mobile-open');
    backdrop?.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar?.classList.remove('mobile-open');
    backdrop?.classList.remove('visible');
    document.body.style.overflow = '';
  }

  hamburgerBtn?.addEventListener('click', openSidebar);
  closeBtn?.addEventListener('click', closeSidebar);
  backdrop?.addEventListener('click', closeSidebar);
}

// ============================================================
// 2. URL QUERY PARSER (Connects from Find a Doctor / Appointments)
// ============================================================
function resolveActiveDoctorFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const docId = params.get('doctorId');
  const aptId = params.get('id') || params.get('aptId');

  if (docId) {
    const found = DOCTORS_DATA.find(d => d.id === docId);
    if (found) activeDoctor = found;
  } else if (aptId === 'apt_003') {
    // Dr. Emily Carter
    const found = DOCTORS_DATA.find(d => d.id === 'doc_003');
    if (found) activeDoctor = found;
    activeAppointment = {
      id: 'apt_003',
      dateFormatted: 'Upcoming',
      time: '10:00 AM',
      status: 'Scheduled',
      typeLabel: 'HD Video Call'
    };
  } else {
    // Default to Dr. Sarah Wilson
    activeDoctor = DOCTORS_DATA[0];
  }
}

// ============================================================
// 3. LOBBY VIEW INITIALIZATION
// ============================================================
function initLobbyView() {
  // Populate Hero card
  const nameEl    = document.getElementById('hero-doc-name');
  const specEl    = document.getElementById('hero-doc-spec');
  const ratingEl  = document.getElementById('hero-doc-rating');
  const expEl     = document.getElementById('hero-doc-exp');
  const avatarEl  = document.getElementById('hero-doc-avatar');
  const timeEl    = document.getElementById('hero-apt-time');
  const statusEl  = document.getElementById('hero-apt-status');

  if (nameEl)   nameEl.textContent   = activeDoctor.name;
  if (specEl)   specEl.textContent   = `${activeDoctor.specialty} • ${activeDoctor.hospital}`;
  if (ratingEl) ratingEl.textContent = activeDoctor.rating.toFixed(1);
  if (expEl)    expEl.textContent    = `${activeDoctor.experience} years experience`;
  if (avatarEl) avatarEl.textContent = activeDoctor.initials;
  if (timeEl)   timeEl.textContent   = `${activeAppointment.dateFormatted}, ${activeAppointment.time}`;
  if (statusEl) statusEl.textContent = activeAppointment.status;

  // Render History
  renderHistoryList();

  // Hero Join Button
  document.getElementById('btn-hero-join-call')?.addEventListener('click', () => {
    startConsultation();
  });
}

function renderHistoryList() {
  const container = document.getElementById('tele-history-container');
  if (!container) return;

  container.innerHTML = DEMO_CONSULTATION_HISTORY.map(hist => `
    <div class="tele-history-row">
      <div class="tele-hist-left">
        <div class="tele-hist-avatar ${hist.avatarClass}" aria-hidden="true">${hist.doctorInitials}</div>
        <div>
          <h4 class="tele-hist-name">${hist.doctorName}</h4>
          <span class="tele-hist-meta">${hist.doctorSpecialty} • ${hist.date} at ${hist.time} (${hist.duration})</span>
        </div>
      </div>
      <div class="tele-hist-right">
        <span class="rx-status-badge active" style="font-size:0.68rem;">${hist.status}</span>
        <button type="button" class="btn-rx primary btn-view-past-summary" data-id="${hist.id}" style="padding:6px 12px; font-size:0.75rem;">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
          Summary PDF
        </button>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.btn-view-past-summary').forEach(btn => {
    btn.addEventListener('click', () => {
      const hist = DEMO_CONSULTATION_HISTORY.find(h => h.id === btn.dataset.id);
      if (hist) {
        showToast(`Generating consultation summary for ${hist.doctorName}…`, 'info');
        downloadConsultationSummary({
          doctorName: hist.doctorName,
          doctorSpecialty: hist.doctorSpecialty,
          date: hist.date,
          time: hist.time,
          duration: hist.duration,
          consultationId: `MN-TELE-${Math.floor(10000 + Math.random() * 90000)}`,
          type: hist.type,
          status: hist.status,
          patientNotes: hist.notes
        }, btn);
      }
    });
  });
}

// ============================================================
// 4. CONSULTATION ROOM: START, CONTROLS & TIMING
// ============================================================
function startConsultation() {
  sessionState.isInCall = true;
  sessionState.timerSeconds = 0;

  // View switch
  document.getElementById('tele-lobby-view')?.classList.add('hidden');
  document.getElementById('tele-summary-view')?.classList.remove('active');
  const roomView = document.getElementById('tele-room-view');
  roomView?.classList.add('active');

  // Update room Doctor Badges
  const docName = activeDoctor.name;
  const docSpec = activeDoctor.specialty;
  const docInit = activeDoctor.initials;

  const setEl = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setEl('room-doc-name', docName);
  setEl('room-doc-spec', `${docSpec} • Medinexus Telemedicine Room`);
  setEl('room-doc-avatar', docInit);
  setEl('room-sim-name', `${docName}, MD`);
  setEl('room-sim-avatar', docInit);
  setEl('info-tab-doc-name', `${docName}, MD`);
  setEl('info-tab-doc-spec', `${docSpec} • ${activeDoctor.hospital}`);

  // Start Live Timer
  startTimer();

  // Initialize Camera (Webcam or graceful avatar fallback)
  initPatientWebcam();

  // Load starter messages if empty
  if (sessionState.messages.length === 0) {
    sessionState.messages = [
      {
        sender: 'doctor',
        text: `Hello Alex, this is ${activeDoctor.name}. I'm reviewing your latest health telemetry. How have you been feeling since our last visit?`,
        time: getCurrentTimeString()
      }
    ];
    renderChatMessages();
  }

  showToast(`Connected to secure video consultation with ${activeDoctor.name}.`, 'success');
}

function startTimer() {
  clearInterval(sessionState.timerInterval);
  const timerTextEl = document.getElementById('tele-timer-text');

  sessionState.timerInterval = setInterval(() => {
    sessionState.timerSeconds++;
    const m = String(Math.floor(sessionState.timerSeconds / 60)).padStart(2, '0');
    const s = String(sessionState.timerSeconds % 60).padStart(2, '0');
    if (timerTextEl) timerTextEl.textContent = `${m}:${s}`;
  }, 1000);
}

function stopTimer() {
  clearInterval(sessionState.timerInterval);
}

function getFormattedDuration(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  if (m === 0) return `${s} secs`;
  return `${m} min${m > 1 ? 's' : ''} ${s} sec${s !== 1 ? 's' : ''}`;
}

// Patient Webcam integration (Graceful fallback)
async function initPatientWebcam() {
  const videoEl = document.getElementById('tele-patient-webcam');
  const fallbackEl = document.getElementById('tele-patient-fallback');
  const dotEl = document.getElementById('tele-pip-cam-dot');

  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      sessionState.mediaStream = stream;
      if (videoEl) {
        videoEl.srcObject = stream;
        videoEl.style.display = 'block';
      }
      if (fallbackEl) fallbackEl.style.display = 'none';
      if (dotEl) dotEl.className = 'tele-pip-cam-indicator';
    } catch (err) {
      // Permission denied / device unavailable: graceful avatar fallback
      if (videoEl) videoEl.style.display = 'none';
      if (fallbackEl) fallbackEl.style.display = 'flex';
      if (dotEl) dotEl.className = 'tele-pip-cam-indicator';
    }
  } else {
    if (videoEl) videoEl.style.display = 'none';
    if (fallbackEl) fallbackEl.style.display = 'flex';
  }
}

function stopPatientWebcam() {
  if (sessionState.mediaStream) {
    sessionState.mediaStream.getTracks().forEach(track => track.stop());
    sessionState.mediaStream = null;
  }
  const videoEl = document.getElementById('tele-patient-webcam');
  if (videoEl) videoEl.srcObject = null;
}

// ============================================================
// 5. CONSULTATION CONTROLS (MIC, CAM, SPEAKER, CHAT, NOTES, END)
// ============================================================
function initRoomControls() {
  const micBtn     = document.getElementById('btn-ctrl-mic');
  const camBtn     = document.getElementById('btn-ctrl-cam');
  const speakerBtn = document.getElementById('btn-ctrl-speaker');
  const chatBtn    = document.getElementById('btn-ctrl-chat');
  const notesBtn   = document.getElementById('btn-ctrl-notes');
  const setBtn     = document.getElementById('btn-ctrl-settings');
  const endBtn     = document.getElementById('btn-ctrl-end-call');
  const fullBtn    = document.getElementById('btn-toggle-fullscreen');

  // Microphone toggle
  micBtn?.addEventListener('click', () => {
    sessionState.isMicOn = !sessionState.isMicOn;
    micBtn.className = `tele-ctrl-btn ${sessionState.isMicOn ? 'active' : 'muted'}`;
    const lbl = document.getElementById('label-ctrl-mic');
    if (lbl) lbl.textContent = sessionState.isMicOn ? 'Mic ON' : 'Muted';
    showToast(sessionState.isMicOn ? 'Microphone unmuted.' : 'Microphone muted.', 'info');
  });

  // Camera toggle
  camBtn?.addEventListener('click', () => {
    sessionState.isCamOn = !sessionState.isCamOn;
    camBtn.className = `tele-ctrl-btn ${sessionState.isCamOn ? 'active' : 'off'}`;
    const lbl = document.getElementById('label-ctrl-cam');
    if (lbl) lbl.textContent = sessionState.isCamOn ? 'Cam ON' : 'Cam OFF';

    const videoEl = document.getElementById('tele-patient-webcam');
    const fallbackEl = document.getElementById('tele-patient-fallback');
    const dotEl = document.getElementById('tele-pip-cam-dot');

    if (!sessionState.isCamOn) {
      if (videoEl) videoEl.style.display = 'none';
      if (fallbackEl) fallbackEl.style.display = 'flex';
      if (dotEl) dotEl.className = 'tele-pip-cam-indicator off';
      showToast('Camera feed paused.', 'info');
    } else {
      if (sessionState.mediaStream && videoEl) {
        videoEl.style.display = 'block';
        if (fallbackEl) fallbackEl.style.display = 'none';
      }
      if (dotEl) dotEl.className = 'tele-pip-cam-indicator';
      showToast('Camera feed active.', 'info');
    }
  });

  // Speaker toggle
  speakerBtn?.addEventListener('click', () => {
    sessionState.isSpeakerOn = !sessionState.isSpeakerOn;
    speakerBtn.className = `tele-ctrl-btn ${sessionState.isSpeakerOn ? 'active' : 'muted'}`;
    const lbl = document.getElementById('label-ctrl-speaker');
    if (lbl) lbl.textContent = sessionState.isSpeakerOn ? 'Speaker' : 'Muted';
    showToast(sessionState.isSpeakerOn ? 'Speaker audio enabled.' : 'Speaker muted.', 'info');
  });

  // Chat toggle
  chatBtn?.addEventListener('click', () => {
    switchSideTab('chat');
  });

  // Notes toggle
  notesBtn?.addEventListener('click', () => {
    switchSideTab('notes');
  });

  // Settings
  setBtn?.addEventListener('click', () => {
    openModal('modal-device-test-backdrop');
  });

  // End Call
  endBtn?.addEventListener('click', () => {
    openModal('modal-end-call-backdrop');
  });

  // Fullscreen
  fullBtn?.addEventListener('click', () => {
    const stage = document.getElementById('tele-video-stage');
    if (!document.fullscreenElement) {
      stage?.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  });
}

// Side tab switcher
function switchSideTab(tabName) {
  sessionState.activeTab = tabName;

  document.querySelectorAll('.tele-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
    btn.setAttribute('aria-selected', String(btn.dataset.tab === tabName));
  });

  document.querySelectorAll('.tele-tab-content').forEach(pane => {
    pane.classList.toggle('active', pane.id === `tab-content-${tabName}`);
  });
}

// ============================================================
// 6. IN-CALL CHAT & NOTES ENGINE
// ============================================================
function initChatAndNotes() {
  // Tab buttons
  document.querySelectorAll('.tele-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      switchSideTab(btn.dataset.tab);
    });
  });

  // Chat Form Submit
  const chatForm = document.getElementById('tele-chat-form');
  const chatInput = document.getElementById('tele-chat-input');

  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput?.value.trim();
    if (!text) return;

    sendChatMessage(text);
    if (chatInput) chatInput.value = '';
  });

  // Quick Prompt Chips
  document.querySelectorAll('.tele-prompt-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const text = chip.dataset.text;
      if (text) sendChatMessage(text);
    });
  });

  // Notes Auto-Save & Manual Save Button
  const notesTextarea = document.getElementById('tele-notes-input');
  const saveNotesBtn = document.getElementById('btn-save-notes');

  // Load saved session notes if available
  const savedNotes = localStorage.getItem('medinexus_tele_notes');
  if (savedNotes && notesTextarea) {
    notesTextarea.value = savedNotes;
    sessionState.patientNotes = savedNotes;
  }

  notesTextarea?.addEventListener('input', (e) => {
    sessionState.patientNotes = e.target.value;
    localStorage.setItem('medinexus_tele_notes', sessionState.patientNotes);
  });

  saveNotesBtn?.addEventListener('click', () => {
    sessionState.patientNotes = notesTextarea?.value || '';
    localStorage.setItem('medinexus_tele_notes', sessionState.patientNotes);
    showToast('Consultation notes saved successfully.', 'success');
  });
}

function sendChatMessage(text) {
  // Add Patient Message
  sessionState.messages.push({
    sender: 'patient',
    text: text,
    time: getCurrentTimeString()
  });
  renderChatMessages();

  // Simulated Doctor Auto-Reply after realistic delay
  setTimeout(() => {
    const reply = generateDoctorReply(text);
    sessionState.messages.push({
      sender: 'doctor',
      text: reply,
      time: getCurrentTimeString()
    });
    renderChatMessages();
  }, 1200);
}

function renderChatMessages() {
  const feed = document.getElementById('tele-chat-feed');
  if (!feed) return;

  feed.innerHTML = sessionState.messages.map(msg => `
    <div class="tele-msg ${msg.sender}">
      <div class="tele-msg-bubble">${escapeHtml(msg.text)}</div>
      <span class="tele-msg-time">${msg.time}</span>
    </div>
  `).join('');

  feed.scrollTop = feed.scrollHeight;
}

function generateDoctorReply(patientText) {
  const q = patientText.toLowerCase();

  if (q.includes('headache') || q.includes('dizz') || q.includes('pain')) {
    return "Thank you for letting me know. Mild tension headaches can be related to screen fatigue or hydration. Since your blood pressure is well-controlled today at 122/80, let's keep monitoring it. If the headache becomes severe or throbbing, please inform me right away.";
  }
  if (q.includes('lipid') || q.includes('cholesterol') || q.includes('lab') || q.includes('blood test')) {
    return "I've pulled up your Lipid Profile from August 10. Your Total Cholesterol was 215 mg/dL with LDL at 138 mg/dL. That is why Atorvastatin 20mg was prescribed. We will do a repeat check in 3 months.";
  }
  if (q.includes('atorvastatin') || q.includes('medication') || q.includes('side effect') || q.includes('dose')) {
    return "Atorvastatin 20mg is generally well-tolerated. Remember to take it at bedtime with water. Avoid excess grapefruit juice. If you experience any unexplained muscle cramps or tenderness, please contact our clinic.";
  }
  if (q.includes('appointment') || q.includes('schedule') || q.includes('follow-up') || q.includes('next')) {
    return "I recommend scheduling our next follow-up video consultation in approximately 3 months. You can also message me anytime through the Medinexus portal.";
  }
  return `Thank you for sharing that. I have noted this in your clinical record. We will adjust your recommendations accordingly in today's consultation summary.`;
}

function getCurrentTimeString() {
  return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============================================================
// 7. END CONSULTATION & SUMMARY SCREEN
// ============================================================
function endConsultationConfirmed() {
  closeModal('modal-end-call-backdrop');

  sessionState.isInCall = false;
  stopTimer();
  stopPatientWebcam();

  // Switch to Summary View
  document.getElementById('tele-room-view')?.classList.remove('active');
  const summaryView = document.getElementById('tele-summary-view');
  summaryView?.classList.add('active');

  const durationFormatted = getFormattedDuration(sessionState.timerSeconds || 18);
  const nowFormatted = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

  // Populate Summary View
  const setEl = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
  setEl('sum-doc-name', activeDoctor.name);
  setEl('sum-doc-spec', activeDoctor.specialty);
  setEl('sum-date-time', `${nowFormatted} • ${getCurrentTimeString()}`);
  setEl('sum-duration', durationFormatted);

  // Notes view
  const notesContent = document.getElementById('tele-sum-notes-content');
  if (notesContent) {
    if (sessionState.patientNotes && sessionState.patientNotes.trim()) {
      notesContent.textContent = sessionState.patientNotes;
    } else {
      notesContent.textContent = 'No specific patient notes entered during this consultation session.';
    }
  }

  showToast('Consultation ended. Clinical summary generated.', 'success');
}

function initSummaryActions() {
  // Download Summary PDF
  const downloadBtn = document.getElementById('btn-download-consultation-summary');
  downloadBtn?.addEventListener('click', () => {
    const durationFormatted = getFormattedDuration(sessionState.timerSeconds || 18);
    const nowFormatted = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    showToast('Generating official consultation summary PDF…', 'info');
    downloadConsultationSummary({
      doctorName: activeDoctor.name,
      doctorSpecialty: activeDoctor.specialty,
      date: nowFormatted,
      time: getCurrentTimeString(),
      duration: durationFormatted,
      consultationId: `MN-TELE-${Math.floor(10000 + Math.random() * 90000)}`,
      type: 'Video Consultation (HD Encrypted)',
      status: 'COMPLETED',
      patientNotes: sessionState.patientNotes,
      discussion: [
        'Reviewed resting vitals telemetry: Heart rate 72 bpm, BP 122/80 mmHg (controlled).',
        'Addressed patient inquiry regarding evening fatigue and exercise tolerance.',
        'Confirmed tolerance of Atorvastatin 20mg with no myopathy or muscle discomfort reported.',
        'Assessed seasonal allergen response; patient reports stable symptom relief.'
      ],
      recommendations: [
        'Maintain daily Atorvastatin 20mg oral regimen at bedtime.',
        'Log blood pressure twice weekly in Medinexus patient portal.',
        'Continue moderate cardiovascular exercise (30 mins daily walking).',
        'Follow-up video consultation recommended in 3 months.'
      ]
    }, downloadBtn);
  });

  // Back to Telemedicine Lobby
  document.getElementById('btn-back-to-telemedicine')?.addEventListener('click', () => {
    document.getElementById('tele-summary-view')?.classList.remove('active');
    document.getElementById('tele-lobby-view')?.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// ============================================================
// 8. MODAL HELPERS
// ============================================================
function initModals() {
  // End Call Modal
  const endBackdrop = document.getElementById('modal-end-call-backdrop');
  document.getElementById('btn-cancel-end-call')?.addEventListener('click', () => closeModal('modal-end-call-backdrop'));
  document.getElementById('btn-confirm-end-call')?.addEventListener('click', endConsultationConfirmed);

  // Device Test Modal
  document.getElementById('btn-open-device-test')?.addEventListener('click', () => openModal('modal-device-test-backdrop'));
  document.getElementById('btn-close-device-test')?.addEventListener('click', () => closeModal('modal-device-test-backdrop'));
  document.getElementById('btn-done-device-test')?.addEventListener('click', () => closeModal('modal-device-test-backdrop'));

  // Backdrop click dismiss
  document.querySelectorAll('.appt-modal-backdrop').forEach(bd => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) bd.classList.remove('open');
    });
  });

  // ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.appt-modal-backdrop.open').forEach(bd => bd.classList.remove('open'));
    }
  });
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('open');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}

// ============================================================
// 9. TOAST NOTIFICATION HELPER
// ============================================================
function showToast(message, type = 'info') {
  let toast = document.getElementById('tele-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'tele-toast';
    toast.className = 'appt-toast';
    document.body.appendChild(toast);
  }

  const iconSvg = type === 'success'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon success"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : type === 'warning'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon warning"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon info"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="8"></line></svg>`;

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  toast.className = `appt-toast ${type} show`;

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3500);
}
