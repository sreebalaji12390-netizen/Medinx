/**
 * MEDINEXUS — APPOINTMENTS PAGE CONTROLLER
 * Phase 4.4 — Full appointments management: listing, search, filter,
 *              view details, reschedule, cancel, book new, join consultation
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { initHeaderNotifications } from '../notifications.js';

// ============================================================
// DYNAMIC DATE & TIME ENGINE HELPERS
// ============================================================
function getDynamicDateISO(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDynamicDateFormatted(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
}

function getLocalTodayISO() {
  return getDynamicDateISO(0);
}

// ============================================================
// APPOINTMENTS DEMO DATA
// ============================================================
const INITIAL_APPOINTMENTS = [
  {
    id: 'apt_001',
    doctorName: 'Dr. Sarah Wilson',
    doctorId: 'doc_001',
    doctorInitials: 'SW',
    avatarClass: 'av-cyan',
    specialty: 'Cardiologist',
    rating: 4.9,
    reviews: 184,
    hospital: 'Medinexus Heart & Vascular Pavilion',
    dateLabel: 'Today',
    dateISO: getDynamicDateISO(0),
    dateFormatted: getDynamicDateFormatted(0),
    time: '04:00 PM',
    duration: '30 mins',
    type: 'video',
    typeLabel: 'Video Consultation',
    status: 'confirmed',
    statusLabel: 'Confirmed',
    aptId: 'MN-APT-00184',
    patientName: 'Alex Johnson',
    instructions: 'Please have your latest blood pressure log ready before connecting.',
    meetingUrl: 'telemedicine.html?id=apt_001',
    slots: ['10:30 AM', '11:00 AM', '2:00 PM', '3:30 PM', '5:00 PM'],
  },
  {
    id: 'apt_002',
    doctorName: 'Dr. Michael Chen',
    doctorId: 'doc_002',
    doctorInitials: 'MC',
    avatarClass: 'av-violet',
    specialty: 'Neurologist',
    rating: 4.8,
    reviews: 156,
    hospital: 'Medinexus Neuroscience Institute',
    dateLabel: 'Tomorrow',
    dateISO: getDynamicDateISO(1),
    dateFormatted: getDynamicDateFormatted(1),
    time: '02:00 PM',
    duration: '30 mins',
    type: 'inperson',
    typeLabel: 'In-Person Consultation',
    status: 'confirmed',
    statusLabel: 'Confirmed',
    aptId: 'MN-APT-00185',
    patientName: 'Alex Johnson',
    instructions: 'Bring your previous MRI reports and symptom diary.',
    meetingUrl: null,
    slots: ['9:00 AM', '11:30 AM', '2:00 PM', '4:00 PM'],
  },
  {
    id: 'apt_003',
    doctorName: 'Dr. Emily Carter',
    doctorId: 'doc_003',
    doctorInitials: 'EC',
    avatarClass: 'av-rose',
    specialty: 'Dermatologist',
    rating: 4.7,
    reviews: 129,
    hospital: 'Medinexus Skin & Aesthetics Clinic',
    dateLabel: getDynamicDateFormatted(5),
    dateISO: getDynamicDateISO(5),
    dateFormatted: getDynamicDateFormatted(5),
    time: '10:00 AM',
    duration: '20 mins',
    type: 'video',
    typeLabel: 'Video Consultation',
    status: 'scheduled',
    statusLabel: 'Scheduled',
    aptId: 'MN-APT-00186',
    patientName: 'Alex Johnson',
    instructions: 'No special prep required. Have good lighting for the video session.',
    meetingUrl: 'telemedicine.html?id=apt_003',
    slots: ['10:00 AM', '1:00 PM', '3:00 PM', '5:30 PM'],
  },
  {
    id: 'apt_004',
    doctorName: 'Dr. Priya Sharma',
    doctorId: 'doc_005',
    doctorInitials: 'PS',
    avatarClass: 'av-green',
    specialty: 'General Medicine',
    rating: 4.8,
    reviews: 171,
    hospital: 'Medinexus Primary Care Center',
    dateLabel: getDynamicDateFormatted(10),
    dateISO: getDynamicDateISO(10),
    dateFormatted: getDynamicDateFormatted(10),
    time: '08:30 AM',
    duration: '30 mins',
    type: 'inperson',
    typeLabel: 'In-Person Consultation',
    status: 'pending',
    statusLabel: 'Pending Confirmation',
    aptId: 'MN-APT-00187',
    patientName: 'Alex Johnson',
    instructions: 'Fasting required 8 hours prior. Bring all current medications.',
    meetingUrl: null,
    slots: ['8:30 AM', '10:00 AM', '12:00 PM', '2:30 PM'],
  }
];

const PAST_APPOINTMENTS = [
  {
    id: 'past_001',
    doctorName: 'Dr. Sarah Wilson',
    doctorInitials: 'SW',
    avatarClass: 'av-cyan',
    specialty: 'Cardiologist',
    dateFormatted: 'Aug 28, 2026',
    type: 'video',
    typeLabel: 'Video Consultation',
    status: 'completed',
    statusLabel: 'Completed',
    aptId: 'MN-APT-00181',
    hospital: 'Medinexus Heart & Vascular Pavilion',
    duration: '30 mins',
    time: '10:00 AM',
    patientName: 'Alex Johnson',
    instructions: '',
  },
  {
    id: 'past_002',
    doctorName: 'Dr. Emily Carter',
    doctorInitials: 'EC',
    avatarClass: 'av-rose',
    specialty: 'Dermatologist',
    dateFormatted: 'Aug 25, 2026',
    type: 'inperson',
    typeLabel: 'In-Person Visit',
    status: 'completed',
    statusLabel: 'Completed',
    aptId: 'MN-APT-00178',
    hospital: 'Medinexus Skin & Aesthetics Clinic',
    duration: '20 mins',
    time: '2:00 PM',
    patientName: 'Alex Johnson',
    instructions: '',
  },
  {
    id: 'past_003',
    doctorName: 'Dr. David Lee',
    doctorInitials: 'DL',
    avatarClass: 'av-teal',
    specialty: 'Pediatrics',
    dateFormatted: 'Aug 16, 2026',
    type: 'video',
    typeLabel: 'Video Consultation',
    status: 'completed',
    statusLabel: 'Completed',
    aptId: 'MN-APT-00172',
    hospital: 'Medinexus Children\'s Health Hub',
    duration: '20 mins',
    time: '11:00 AM',
    patientName: 'Alex Johnson',
    instructions: '',
  },
  {
    id: 'past_004',
    doctorName: 'Dr. James Anderson',
    doctorInitials: 'JA',
    avatarClass: 'av-amber',
    specialty: 'Orthopedics',
    dateFormatted: 'Aug 10, 2026',
    type: 'inperson',
    typeLabel: 'In-Person Visit',
    status: 'completed',
    statusLabel: 'Completed',
    aptId: 'MN-APT-00168',
    hospital: 'Medinexus Sports & Orthopedic Center',
    duration: '45 mins',
    time: '9:30 AM',
    patientName: 'Alex Johnson',
    instructions: '',
  },
  {
    id: 'past_005',
    doctorName: 'Dr. Omar Hassan',
    doctorInitials: 'OH',
    avatarClass: 'av-cyan',
    specialty: 'Cardiologist',
    dateFormatted: 'Jul 22, 2026',
    type: 'inperson',
    typeLabel: 'In-Person Visit',
    status: 'cancelled',
    statusLabel: 'Cancelled',
    aptId: 'MN-APT-00159',
    hospital: 'Medinexus Heart & Vascular Pavilion',
    duration: '30 mins',
    time: '10:00 AM',
    patientName: 'Alex Johnson',
    instructions: '',
  }
];

// ============================================================
// STATE
// ============================================================
let appointments = INITIAL_APPOINTMENTS.map(a => ({ ...a }));
let activeFilter = 'all';
let searchQuery = '';
let activeConsultFilter = '';
let activeDateFilter = '';
let pendingCancelId = null;
let pendingRescheduleId = null;

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  if (!guardRoute('patient')) return;

  const user = getCurrentUser() || PATIENT_DATA;
  const patient = { ...PATIENT_DATA, ...user };

  initHeaderBadge(patient);
  initMobileDrawer();
  initNotifications();
  initLogout();

  // Check if we came from Find a Doctor → Book flow
  checkPreselectedDoctor();

  renderAll();
  initSummaryCards();
  initSearch();
  initFilterTabs();
  initExtraFilters();
  initCustomCalendar();
  initBookNewModal();
  initDetailsModal();
  initRescheduleModal();
  initCancelModal();
  initJoinModal();
});

// ============================================================
// HEADER BADGE
// ============================================================
function initHeaderBadge(patient) {
  const nameEl = document.getElementById('header-badge-name');
  const idEl   = document.getElementById('header-badge-id');
  if (nameEl) nameEl.textContent = patient.name || 'Alex Johnson';
  if (idEl)   idEl.textContent   = patient.id   || 'MN-10284';
}

// ============================================================
// MOBILE DRAWER
// ============================================================
function initMobileDrawer() {
  const hamburger = document.getElementById('btn-hamburger-menu');
  const sidebar   = document.getElementById('app-sidebar');
  const backdrop  = document.getElementById('sidebar-backdrop');
  const closeBtn  = document.getElementById('btn-sidebar-close');
  const open  = () => { sidebar?.classList.add('drawer-open'); backdrop?.classList.add('active'); };
  const close = () => { sidebar?.classList.remove('drawer-open'); backdrop?.classList.remove('active'); };
  hamburger?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
}

// ============================================================
// NOTIFICATIONS DROPDOWN
// ============================================================
function initNotifications() {
  initHeaderNotifications();
}

// ============================================================
// LOGOUT
// ============================================================
function initLogout() {
  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', () => logout('login.html'));
  });
}

// ============================================================
// PRE-SELECTED DOCTOR FROM FIND-A-DOCTOR PAGE
// ============================================================
function checkPreselectedDoctor() {
  const stored = sessionStorage.getItem('medinexus_selected_doctor');
  if (!stored) return;
  try {
    const doc = JSON.parse(stored);
    sessionStorage.removeItem('medinexus_selected_doctor');
    // Auto-open book modal pre-filled with that doctor
    setTimeout(() => openBookModal(doc), 500);
  } catch (_) {}
}

// ============================================================
// RENDER ALL
// ============================================================
function renderAll() {
  renderUpcoming();
  renderPast();
  updateSummaryCounts();
}

// ============================================================
// SUMMARY CARDS
// ============================================================
function initSummaryCards() {
  updateSummaryCounts();
}

function updateSummaryCounts() {
  const upcoming  = appointments.filter(a => a.status !== 'cancelled' && a.status !== 'completed').length;
  const today     = appointments.filter(a => a.dateLabel === 'Today' && a.status !== 'cancelled').length;
  const completed = PAST_APPOINTMENTS.filter(a => a.status === 'completed').length;
  const cancelled = [...appointments, ...PAST_APPOINTMENTS].filter(a => a.status === 'cancelled').length;

  setCount('count-upcoming',  upcoming);
  setCount('count-today',     today);
  setCount('count-completed', completed);
  setCount('count-cancelled', cancelled);
}

function setCount(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

// ============================================================
// SEARCH
// ============================================================
function initSearch() {
  const input = document.getElementById('appt-search-input');
  if (input) {
    input.addEventListener('input', () => {
      searchQuery = input.value.trim().toLowerCase();
      renderUpcoming();
    });
  }
}

// ============================================================
// FILTER TABS
// ============================================================
function initFilterTabs() {
  document.querySelectorAll('.filter-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter || 'all';
      renderUpcoming();
    });
  });
}

// ============================================================
// EXTRA FILTERS
// ============================================================
function initExtraFilters() {
  const consultSel = document.getElementById('filter-consult');
  const dateSel    = document.getElementById('filter-date');
  consultSel?.addEventListener('change', () => { activeConsultFilter = consultSel.value; renderUpcoming(); });
  dateSel?.addEventListener('change',    () => { activeDateFilter    = dateSel.value;    renderUpcoming(); });
}

// ============================================================
// RENDER UPCOMING
// ============================================================
function renderUpcoming() {
  const container = document.getElementById('upcoming-list');
  const emptyEl   = document.getElementById('upcoming-empty');
  const countEl   = document.getElementById('upcoming-count');
  if (!container) return;

  let filtered = [...appointments];

  // Tab filter
  if (activeFilter === 'upcoming') {
    filtered = filtered.filter(a => a.status !== 'cancelled' && a.status !== 'completed');
  } else if (activeFilter === 'pending') {
    filtered = filtered.filter(a => a.status === 'pending');
  } else if (activeFilter === 'cancelled') {
    filtered = filtered.filter(a => a.status === 'cancelled');
  }

  // Consultation type filter
  if (activeConsultFilter) {
    filtered = filtered.filter(a => a.type === activeConsultFilter);
  }

  // Date filter
  if (activeDateFilter === 'today') {
    filtered = filtered.filter(a => a.dateLabel === 'Today');
  } else if (activeDateFilter === 'week') {
    filtered = filtered.filter(a => {
      const d = new Date(a.dateISO);
      const now = new Date();
      const diff = (d - now) / (1000 * 60 * 60 * 24);
      return diff <= 7;
    });
  }

  // Search
  if (searchQuery) {
    filtered = filtered.filter(a =>
      a.doctorName.toLowerCase().includes(searchQuery) ||
      a.specialty.toLowerCase().includes(searchQuery)  ||
      a.hospital.toLowerCase().includes(searchQuery)   ||
      a.aptId.toLowerCase().includes(searchQuery)
    );
  }

  if (countEl) countEl.textContent = filtered.length;

  if (filtered.length === 0) {
    container.innerHTML = '';
    emptyEl?.classList.add('visible');
    return;
  }

  emptyEl?.classList.remove('visible');
  container.innerHTML = filtered.map(a => buildAppointmentCard(a)).join('');

  // Bind buttons
  container.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => handleCardAction(btn.dataset.action, btn.dataset.id));
  });
}

// ============================================================
// BUILD APPOINTMENT CARD HTML
// ============================================================
function buildAppointmentCard(a) {
  const isVideo = a.type === 'video';
  const showJoin = (a.status === 'confirmed' || a.status === 'scheduled') && isVideo;
  const isCancelled = a.status === 'cancelled';

  const joinBtn = showJoin
    ? `<button class="btn-apt join" data-action="join" data-id="${a.id}" aria-label="Join video consultation">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>
        Join Consultation
      </button>`
    : '';

  const cancelBtn = !isCancelled
    ? `<button class="btn-apt cancel" data-action="cancel" data-id="${a.id}" aria-label="Cancel appointment">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        Cancel
      </button>`
    : '';

  const rescheduleBtn = !isCancelled
    ? `<button class="btn-apt reschedule" data-action="reschedule" data-id="${a.id}" aria-label="Reschedule appointment">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
        Reschedule
      </button>`
    : '';

  const dotPulse = a.status === 'confirmed' ? 'pulse' : '';
  const statusBadgeClass = a.status;
  const statusLabel = a.statusLabel;

  return `
    <div class="appt-card status-${a.status}" data-card-id="${a.id}" role="article" aria-label="Appointment with ${a.doctorName}">
      <div class="appt-doctor-avatar ${a.avatarClass}" aria-hidden="true">${a.doctorInitials}</div>
      <div class="appt-card-body">
        <div class="appt-card-top">
          <div>
            <h3 class="appt-doctor-name">${a.doctorName}</h3>
            <p class="appt-doctor-specialty">${a.specialty}</p>
            <div class="appt-doctor-rating">
              <span class="star">★</span>
              <span class="val">${a.rating}</span>
              <span>(${a.reviews} reviews)</span>
            </div>
          </div>
          <span class="appt-status-badge ${statusBadgeClass}" aria-label="Status: ${statusLabel}">
            <span class="status-dot-ind ${dotPulse}" aria-hidden="true"></span>
            ${statusLabel}
          </span>
        </div>

        <div class="appt-meta-grid">
          <div class="appt-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <strong>${a.dateLabel === 'Today' || a.dateLabel === 'Tomorrow' ? a.dateLabel + ' •' : ''} ${a.dateFormatted}</strong>
          </div>
          <div class="appt-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            <strong>${a.time}</strong> &nbsp;·&nbsp; ${a.duration}
          </div>
          <div class="appt-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
            ${a.hospital}
          </div>
          <div class="appt-meta-item">
            <span class="appt-type-badge ${a.type}">
              ${isVideo
                ? '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>'
                : '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>'}
              ${a.typeLabel}
            </span>
          </div>
        </div>

        <div class="appt-card-actions">
          ${joinBtn}
          <button class="btn-apt details" data-action="details" data-id="${a.id}" aria-label="View appointment details">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            View Details
          </button>
          ${rescheduleBtn}
          ${cancelBtn}
        </div>
      </div>
    </div>
  `;
}

// ============================================================
// RENDER PAST APPOINTMENTS
// ============================================================
function renderPast() {
  const grid = document.getElementById('past-grid');
  if (!grid) return;

  grid.innerHTML = PAST_APPOINTMENTS.map(a => `
    <div class="past-appt-card" role="article" aria-label="Past appointment with ${a.doctorName}">
      <div class="past-avatar ${a.avatarClass}" aria-hidden="true">${a.doctorInitials}</div>
      <div class="past-appt-info">
        <h4 class="past-doctor-name">${a.doctorName}</h4>
        <p class="past-doctor-specialty">${a.specialty}</p>
        <div class="past-meta">
          <span>${a.dateFormatted}</span>
          <span class="sep">·</span>
          <span>${a.typeLabel}</span>
          <span class="sep">·</span>
          <span class="appt-status-badge ${a.status}" style="font-size:0.65rem; padding:2px 7px;">${a.statusLabel}</span>
        </div>
        <div class="past-appt-actions">
          <button class="btn-apt summary" data-action="past-details" data-id="${a.id}" style="padding:6px 10px; font-size:0.72rem;">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            View Summary
          </button>
          <button class="btn-apt details" data-action="past-details" data-id="${a.id}" style="padding:6px 10px; font-size:0.72rem;">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
            Details
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Bind past card actions
  grid.querySelectorAll('[data-action="past-details"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const apt = PAST_APPOINTMENTS.find(a => a.id === btn.dataset.id);
      if (apt) showDetailsModal(apt);
    });
  });
}

// ============================================================
// CARD ACTION DISPATCHER
// ============================================================
function handleCardAction(action, id) {
  switch (action) {
    case 'join':        showJoinModal(id);       break;
    case 'details':     showDetailsModal(appointments.find(a => a.id === id)); break;
    case 'reschedule':  showRescheduleModal(id); break;
    case 'cancel':      showCancelModal(id);     break;
  }
}

// ============================================================
// JOIN CONSULTATION MODAL
// ============================================================
function initJoinModal() {
  const backdrop = document.getElementById('modal-join-backdrop');
  const closeBtn = document.getElementById('modal-join-close');
  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeModal('modal-join-backdrop'); });
  closeBtn?.addEventListener('click', () => closeModal('modal-join-backdrop'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAllModals(); });
}

function showJoinModal(id) {
  const apt = appointments.find(a => a.id === id);
  if (!apt) return;

  document.getElementById('join-doctor-name').textContent = apt.doctorName;
  document.getElementById('join-apt-time').textContent    = apt.time;
  document.getElementById('join-apt-date').textContent    = apt.dateFormatted;
  document.getElementById('join-apt-dur').textContent     = apt.duration;

  const joinBtn = document.getElementById('btn-join-now');
  if (joinBtn && apt.meetingUrl) {
    joinBtn.href = apt.meetingUrl;
  }

  openModal('modal-join-backdrop');
}

// ============================================================
// VIEW DETAILS MODAL
// ============================================================
function initDetailsModal() {
  const backdrop = document.getElementById('modal-details-backdrop');
  const closeBtn = document.getElementById('modal-details-close');
  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeModal('modal-details-backdrop'); });
  closeBtn?.addEventListener('click', () => closeModal('modal-details-backdrop'));
}

function showDetailsModal(apt) {
  if (!apt) return;

  const isVideo = apt.type === 'video';

  document.getElementById('detail-doctor-name').textContent    = apt.doctorName;
  document.getElementById('detail-specialty').textContent      = apt.specialty;
  document.getElementById('detail-date').textContent           = apt.dateFormatted;
  document.getElementById('detail-time').textContent           = apt.time;
  document.getElementById('detail-duration').textContent       = apt.duration;
  document.getElementById('detail-consult').textContent        = apt.typeLabel;
  document.getElementById('detail-hospital').textContent       = apt.hospital;
  document.getElementById('detail-apt-id').textContent         = apt.aptId || 'N/A';
  document.getElementById('detail-patient').textContent        = apt.patientName || 'Alex Johnson';
  document.getElementById('detail-instructions').textContent   = apt.instructions || 'No special instructions.';

  const statusEl = document.getElementById('detail-status');
  if (statusEl) {
    statusEl.className = `appt-status-badge ${apt.status}`;
    statusEl.textContent = apt.statusLabel;
  }

  openModal('modal-details-backdrop');
}

// ============================================================
// DOCTORS & DYNAMIC TIME SLOT AVAILABILITY ENGINE
// ============================================================
const DOCTOR_MAP = {
  'doc_001': { name: 'Dr. Sarah Wilson',   initials: 'SW', av: 'av-cyan',   specialty: 'Cardiologist',    hospital: 'Medinexus Heart & Vascular Pavilion',    rating: 4.9, reviews: 184, slots: ['10:30 AM', '11:00 AM', '2:00 PM', '3:30 PM', '5:00 PM'] },
  'doc_002': { name: 'Dr. Michael Chen',   initials: 'MC', av: 'av-violet', specialty: 'Neurologist',      hospital: 'Medinexus Neuroscience Institute',         rating: 4.8, reviews: 156, slots: ['9:00 AM', '11:30 AM', '2:30 PM', '4:00 PM'] },
  'doc_003': { name: 'Dr. Emily Carter',   initials: 'EC', av: 'av-rose',   specialty: 'Dermatologist',    hospital: 'Medinexus Skin & Aesthetics Clinic',      rating: 4.7, reviews: 129, slots: ['10:00 AM', '1:00 PM', '3:00 PM', '5:30 PM'] },
  'doc_004': { name: 'Dr. James Anderson', initials: 'JA', av: 'av-amber',  specialty: 'Orthopedist',      hospital: 'Medinexus Sports & Orthopedic Center',    rating: 4.9, reviews: 203, slots: ['9:30 AM', '11:00 AM', '2:00 PM'] },
  'doc_005': { name: 'Dr. Priya Sharma',   initials: 'PS', av: 'av-green',  specialty: 'General Physician',hospital: 'Medinexus Primary Care Center',           rating: 4.8, reviews: 171, slots: ['8:30 AM', '10:00 AM', '12:00 PM', '2:30 PM', '4:30 PM', '6:00 PM'] },
  'doc_006': { name: 'Dr. David Lee',      initials: 'DL', av: 'av-teal',   specialty: 'Pediatrician',     hospital: "Medinexus Children's Health Hub",         rating: 4.9, reviews: 196, slots: ['9:00 AM', '10:30 AM', '1:00 PM', '3:00 PM'] },
  'doc_007': { name: 'Dr. Rachel Foster',  initials: 'RF', av: 'av-violet', specialty: 'Neurologist',      hospital: 'Medinexus Neuroscience Institute',         rating: 4.8, reviews: 142, slots: ['10:00 AM', '2:00 PM', '4:00 PM'] },
  'doc_008': { name: 'Dr. Omar Hassan',    initials: 'OH', av: 'av-cyan',   specialty: 'Cardiologist',    hospital: 'Medinexus Heart & Vascular Pavilion',    rating: 4.9, reviews: 221, slots: ['8:00 AM', '10:00 AM', '12:00 PM', '3:00 PM'] },
};

const DEFAULT_BOOKING_SLOTS = [
  '9:00 AM', '10:00 AM', '11:00 AM', '11:30 AM',
  '2:00 PM', '3:00 PM', '3:30 PM', '4:00 PM', '5:00 PM'
];

function getDoctorSlots(doctorId) {
  if (doctorId && DOCTOR_MAP[doctorId]?.slots) {
    return DOCTOR_MAP[doctorId].slots;
  }
  return DEFAULT_BOOKING_SLOTS;
}

function parseSlotTimeToMinutes(slotStr) {
  if (!slotStr) return 0;
  const match = slotStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3].toUpperCase();

  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  return hours * 60 + minutes;
}

function isSlotAvailable(dateISO, slotStr, bufferMinutes = 30) {
  if (!dateISO) return true; // If no date selected yet, keep visible

  const todayISO = getLocalTodayISO();

  // If selected date is strictly in the past, slot is unavailable
  if (dateISO < todayISO) {
    return false;
  }

  // If selected date is in the future (tomorrow onwards), slot is available based on doctor schedule
  if (dateISO > todayISO) {
    return true;
  }

  // If selected date is TODAY:
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const slotMinutes = parseSlotTimeToMinutes(slotStr);

  // Require slot to be at least bufferMinutes ahead of current local time
  return slotMinutes >= (nowMinutes + bufferMinutes);
}

function updateTimeSlotsGrid(containerId, doctorId, dateISO) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const slots = getDoctorSlots(doctorId);
  const todayISO = getLocalTodayISO();
  let availableCount = 0;

  let html = slots.map(slot => {
    const available = isSlotAvailable(dateISO, slot, 30);
    if (available) {
      availableCount++;
      return `<button class="slot-btn" type="button" data-slot="${slot}">${slot}</button>`;
    } else {
      return `<button class="slot-btn disabled" type="button" disabled title="This time slot has already passed" data-slot="${slot}">${slot}</button>`;
    }
  }).join('');

  if (dateISO && dateISO === todayISO && availableCount === 0) {
    html += `
      <div class="slots-no-availability" role="alert">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>No remaining slots available today. Please pick tomorrow or a future date.</span>
      </div>
    `;
  }

  container.innerHTML = html;
}

// ============================================================
// RESCHEDULE MODAL
// ============================================================
function initRescheduleModal() {
  const backdrop = document.getElementById('modal-reschedule-backdrop');
  const closeBtn = document.getElementById('modal-reschedule-close');
  const cancelBtn = document.getElementById('btn-reschedule-cancel');
  const confirmBtn = document.getElementById('btn-reschedule-confirm');
  const slotGrid = document.getElementById('reschedule-slot-grid');
  const dateInput = document.getElementById('reschedule-date');

  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeModal('modal-reschedule-backdrop'); });
  closeBtn?.addEventListener('click', () => closeModal('modal-reschedule-backdrop'));
  cancelBtn?.addEventListener('click', () => closeModal('modal-reschedule-backdrop'));

  // When date changes in reschedule modal, dynamically refresh slots
  dateInput?.addEventListener('change', () => {
    const apt = appointments.find(a => a.id === pendingRescheduleId);
    const newDate = dateInput.value;
    updateTimeSlotsGrid('reschedule-slot-grid', apt?.doctorId || '', newDate);
  });

  // Slot selection
  slotGrid?.addEventListener('click', e => {
    const slot = e.target.closest('.slot-btn');
    if (!slot || slot.disabled || slot.classList.contains('disabled')) return;
    slotGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    slot.classList.add('selected');
  });

  confirmBtn?.addEventListener('click', () => {
    if (!pendingRescheduleId) return;
    const newDate = document.getElementById('reschedule-date')?.value;
    const selectedSlot = slotGrid?.querySelector('.slot-btn.selected');

    if (!newDate) { showToast('Please select a new date.', 'warning'); return; }
    if (!selectedSlot || selectedSlot.disabled || selectedSlot.classList.contains('disabled')) {
      showToast('Please select an available time slot.', 'warning');
      return;
    }

    const slotText = selectedSlot.textContent.trim();
    if (!isSlotAvailable(newDate, slotText, 30)) {
      showToast('This time slot has already passed. Please select a future time slot.', 'warning');
      const apt = appointments.find(a => a.id === pendingRescheduleId);
      updateTimeSlotsGrid('reschedule-slot-grid', apt?.doctorId || '', newDate);
      return;
    }

    const apt = appointments.find(a => a.id === pendingRescheduleId);
    if (apt) {
      const d = new Date(newDate + 'T00:00:00');
      const formatted = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
      apt.time          = slotText;
      apt.dateFormatted = formatted;
      apt.dateISO       = newDate;
      apt.dateLabel     = formatted;
      apt.status        = 'confirmed';
      apt.statusLabel   = 'Confirmed';
    }

    closeModal('modal-reschedule-backdrop');
    renderAll();
    showToast('Appointment rescheduled successfully!', 'success');
  });
}

function showRescheduleModal(id) {
  const apt = appointments.find(a => a.id === id);
  if (!apt) return;
  pendingRescheduleId = id;

  document.getElementById('reschedule-doctor-label').textContent = `Rescheduling with ${apt.doctorName}`;

  // Set min date to today
  const dateInput = document.getElementById('reschedule-date');
  const todayISO = getLocalTodayISO();
  if (dateInput) {
    dateInput.min = todayISO;
    dateInput.value = apt.dateISO || todayISO;
  }

  // Populate slots dynamically based on doctor and date
  updateTimeSlotsGrid('reschedule-slot-grid', apt.doctorId || '', dateInput?.value || todayISO);

  openModal('modal-reschedule-backdrop');
}

// ============================================================
// CANCEL MODAL
// ============================================================
function initCancelModal() {
  const backdrop  = document.getElementById('modal-cancel-backdrop');
  const closeBtn  = document.getElementById('modal-cancel-close');
  const keepBtn   = document.getElementById('btn-keep-appt');
  const cancelBtn = document.getElementById('btn-confirm-cancel');

  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeModal('modal-cancel-backdrop'); });
  closeBtn?.addEventListener('click', () => closeModal('modal-cancel-backdrop'));
  keepBtn?.addEventListener('click',  () => closeModal('modal-cancel-backdrop'));

  cancelBtn?.addEventListener('click', () => {
    if (!pendingCancelId) return;
    const apt = appointments.find(a => a.id === pendingCancelId);
    if (apt) {
      apt.status      = 'cancelled';
      apt.statusLabel = 'Cancelled';
    }
    closeModal('modal-cancel-backdrop');
    renderAll();
    showToast('Appointment cancelled.', 'warning');
  });
}

function showCancelModal(id) {
  const apt = appointments.find(a => a.id === id);
  if (!apt) return;
  pendingCancelId = id;

  document.getElementById('cancel-doctor-name').textContent = apt.doctorName;
  document.getElementById('cancel-apt-date').textContent    = `${apt.dateFormatted} at ${apt.time}`;

  openModal('modal-cancel-backdrop');
}

// ============================================================
// BOOK NEW APPOINTMENT MODAL
// ============================================================
function initBookNewModal() {
  const btn       = document.getElementById('btn-book-new-appt');
  const backdrop  = document.getElementById('modal-book-backdrop');
  const closeBtn  = document.getElementById('modal-book-close');
  const cancelBtn = document.getElementById('btn-book-modal-cancel');
  const confirmBtn = document.getElementById('btn-book-modal-confirm');
  const slotGrid  = document.getElementById('book-slot-grid');
  const doctorSelect = document.getElementById('book-doctor');

  btn?.addEventListener('click', () => openBookModal(null));
  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeModal('modal-book-backdrop'); });
  closeBtn?.addEventListener('click',  () => closeModal('modal-book-backdrop'));
  cancelBtn?.addEventListener('click', () => closeModal('modal-book-backdrop'));

  // When doctor is changed, re-render slots dynamically
  doctorSelect?.addEventListener('change', () => {
    const doc = doctorSelect.value;
    const date = document.getElementById('book-date')?.value || '';
    updateTimeSlotsGrid('book-slot-grid', doc, date);
  });

  slotGrid?.addEventListener('click', e => {
    const slot = e.target.closest('.slot-btn');
    if (!slot || slot.disabled || slot.classList.contains('disabled')) return;
    slotGrid.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    slot.classList.add('selected');
  });

  confirmBtn?.addEventListener('click', () => {
    const doctor  = document.getElementById('book-doctor')?.value;
    const consult = document.getElementById('book-consult')?.value;
    const date    = document.getElementById('book-date')?.value;
    const reason  = document.getElementById('book-reason')?.value?.trim();
    const selectedSlot = slotGrid?.querySelector('.slot-btn.selected');

    if (!doctor)       { showToast('Please select a doctor.',           'warning'); return; }
    if (!consult)      { showToast('Please select consultation type.',  'warning'); return; }
    if (!date)         { showToast('Please select a date.',             'warning'); return; }
    if (!selectedSlot || selectedSlot.disabled || selectedSlot.classList.contains('disabled')) {
      showToast('Please select an available time slot.', 'warning');
      return;
    }

    const slotText = selectedSlot.textContent.trim();
    if (!isSlotAvailable(date, slotText, 30)) {
      showToast('This time slot has already passed. Please select an upcoming slot.', 'warning');
      updateTimeSlotsGrid('book-slot-grid', doctor, date);
      return;
    }

    const d = new Date(date + 'T00:00:00');
    const formatted = d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });

    const doc = DOCTOR_MAP[doctor] || { name: 'Dr. Unknown', initials: '??', av: 'av-blue', specialty: 'General Medicine', hospital: 'Medinexus Clinic', rating: 4.5, reviews: 0 };

    const isVideo = consult === 'video';
    const newApt = {
      id: 'apt_new_' + Date.now(),
      doctorName: doc.name,
      doctorId: doctor,
      doctorInitials: doc.initials,
      avatarClass: doc.av,
      specialty: doc.specialty,
      rating: doc.rating,
      reviews: doc.reviews,
      hospital: doc.hospital,
      dateLabel: formatted,
      dateISO: date,
      dateFormatted: formatted,
      time: slotText,
      duration: '30 mins',
      type: consult,
      typeLabel: isVideo ? 'Video Consultation' : 'In-Person Consultation',
      status: 'confirmed',
      statusLabel: 'Confirmed',
      aptId: 'MN-APT-' + String(Math.floor(Math.random() * 90000) + 10000),
      patientName: 'Alex Johnson',
      instructions: reason || 'No special instructions.',
      meetingUrl: isVideo ? 'telemedicine.html?id=new' : null,
      slots: doc.slots || DEFAULT_BOOKING_SLOTS,
    };

    appointments.unshift(newApt);
    closeModal('modal-book-backdrop');
    activeFilter = 'all';
    document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
    document.querySelector('.filter-tab[data-filter="all"]')?.classList.add('active');
    renderAll();
    showToast(`Appointment booked with ${doc.name}!`, 'success');
  });
}

function openBookModal(preselectedDoc) {
  // Set min date for booking & reset custom datepicker trigger
  const dateInput = document.getElementById('book-date');
  const dateDisplay = document.getElementById('book-date-display');
  if (dateInput) {
    dateInput.value = '';
  }
  if (dateDisplay) {
    dateDisplay.textContent = 'Select consultation date';
    dateDisplay.classList.add('placeholder');
  }

  // Pre-select doctor if coming from Find-a-Doctor
  let selectedDoctorId = '';
  const doctorSelect = document.getElementById('book-doctor');
  if (preselectedDoc) {
    if (doctorSelect) {
      const idMap = {
        'doc_001': 'doc_001', 'doc_002': 'doc_002', 'doc_003': 'doc_003',
        'doc_004': 'doc_004', 'doc_005': 'doc_005', 'doc_006': 'doc_006',
        'doc_007': 'doc_007', 'doc_008': 'doc_008',
      };
      const val = idMap[preselectedDoc.id];
      if (val) {
        doctorSelect.value = val;
        selectedDoctorId = val;
      }
    }
  } else {
    if (doctorSelect) doctorSelect.value = '';
    const consultSelect = document.getElementById('book-consult');
    if (consultSelect) consultSelect.value = '';
    const reasonInput = document.getElementById('book-reason');
    if (reasonInput) reasonInput.value = '';
  }

  // Populate slot grid dynamically
  updateTimeSlotsGrid('book-slot-grid', selectedDoctorId, '');

  openModal('modal-book-backdrop');
}

// ============================================================
// CUSTOM CALENDAR CONTROLLER
// ============================================================
const CAL_MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const CAL_DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

let calCurrentYear = 2026;
let calCurrentMonth = 7; // August (0-indexed)
let calDraftDate = null;  // currently previewed date in open calendar

function initCustomCalendar() {
  const triggerBtn   = document.getElementById('btn-open-calendar');
  const backdrop     = document.getElementById('modal-calendar-backdrop');
  const closeBtn     = document.getElementById('modal-cal-close');
  const cancelBtn    = document.getElementById('cal-btn-cancel');
  const confirmBtn   = document.getElementById('cal-btn-confirm');
  const prevMonthBtn = document.getElementById('cal-btn-prev');
  const nextMonthBtn = document.getElementById('cal-btn-next');
  const jumpTodayBtn = document.getElementById('cal-btn-jump-today');

  // Open calendar
  triggerBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    openCalendarModal();
  });

  triggerBtn?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openCalendarModal();
    }
  });

  // Close calendar backdrop & close button
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeCalendarModal();
  });

  closeBtn?.addEventListener('click', closeCalendarModal);
  cancelBtn?.addEventListener('click', closeCalendarModal);

  // Month navigation
  prevMonthBtn?.addEventListener('click', () => {
    if (calCurrentMonth === 0) {
      calCurrentMonth = 11;
      calCurrentYear--;
    } else {
      calCurrentMonth--;
    }
    renderCalendarGrid();
  });

  nextMonthBtn?.addEventListener('click', () => {
    if (calCurrentMonth === 11) {
      calCurrentMonth = 0;
      calCurrentYear++;
    } else {
      calCurrentMonth++;
    }
    renderCalendarGrid();
  });

  jumpTodayBtn?.addEventListener('click', () => {
    const now = new Date();
    calCurrentYear = now.getFullYear();
    calCurrentMonth = now.getMonth();
    const iso = `${calCurrentYear}-${String(calCurrentMonth + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    selectCalendarDraftDate(iso);
    renderCalendarGrid();
  });

  // Quick Select Chips
  document.querySelectorAll('.cal-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.cal-chip').forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      const action = chip.dataset.quick;
      const targetDate = new Date();

      if (action === 'today') {
        // Today
      } else if (action === 'tomorrow') {
        targetDate.setDate(targetDate.getDate() + 1);
      } else if (action === 'this-week') {
        // 3 days from now
        targetDate.setDate(targetDate.getDate() + 3);
      } else if (action === 'next-week') {
        // Next Monday / 7 days
        targetDate.setDate(targetDate.getDate() + 7);
      }

      calCurrentYear = targetDate.getFullYear();
      calCurrentMonth = targetDate.getMonth();
      const iso = `${calCurrentYear}-${String(calCurrentMonth + 1).padStart(2, '0')}-${String(targetDate.getDate()).padStart(2, '0')}`;
      selectCalendarDraftDate(iso);
      renderCalendarGrid();
    });
  });

  // Confirm Date Selection
  confirmBtn?.addEventListener('click', () => {
    if (!calDraftDate) {
      showToast('Please pick a date on the calendar.', 'warning');
      return;
    }

    const dateInput = document.getElementById('book-date');
    const dateDisplay = document.getElementById('book-date-display');

    if (dateInput) {
      dateInput.value = calDraftDate;
    }

    if (dateDisplay) {
      const d = new Date(calDraftDate + 'T00:00:00');
      const formatted = `${CAL_DAY_NAMES[d.getDay()]}, ${CAL_MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}`;
      dateDisplay.textContent = formatted;
      dateDisplay.classList.remove('placeholder');
    }

    // Dynamically re-filter time slots based on confirmed date & selected doctor
    const doctorVal = document.getElementById('book-doctor')?.value || '';
    updateTimeSlotsGrid('book-slot-grid', doctorVal, calDraftDate);

    closeCalendarModal();
    showToast('Preferred date updated!', 'success');
  });
}

function openCalendarModal() {
  const currentDateVal = document.getElementById('book-date')?.value;
  const now = new Date();

  if (currentDateVal) {
    const parts = currentDateVal.split('-');
    if (parts.length === 3) {
      calCurrentYear = parseInt(parts[0], 10);
      calCurrentMonth = parseInt(parts[1], 10) - 1;
      calDraftDate = currentDateVal;
    }
  } else {
    calCurrentYear = now.getFullYear();
    calCurrentMonth = now.getMonth();
    // Default draft to today
    calDraftDate = `${calCurrentYear}-${String(calCurrentMonth + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  updateCalendarPreview(calDraftDate);
  renderCalendarGrid();

  const backdrop = document.getElementById('modal-calendar-backdrop');
  if (backdrop) {
    backdrop.classList.add('open');
  }
}

function closeCalendarModal() {
  const backdrop = document.getElementById('modal-calendar-backdrop');
  if (backdrop) {
    backdrop.classList.remove('open');
  }
}

function selectCalendarDraftDate(isoDate) {
  calDraftDate = isoDate;
  updateCalendarPreview(isoDate);
}

function updateCalendarPreview(isoDate) {
  const dateTextEl = document.getElementById('cal-preview-date-text');
  const dayTextEl  = document.getElementById('cal-preview-day-text');

  if (!isoDate) {
    if (dateTextEl) dateTextEl.textContent = 'Select a date';
    if (dayTextEl)  dayTextEl.textContent  = 'No date selected yet';
    return;
  }

  const d = new Date(isoDate + 'T00:00:00');
  const dayName = CAL_DAY_NAMES[d.getDay()];
  const formatted = `${d.getDate()} ${CAL_MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`;

  if (dateTextEl) dateTextEl.textContent = formatted;
  if (dayTextEl)  dayTextEl.textContent  = dayName;
}

function renderCalendarGrid() {
  const container = document.getElementById('cal-days-container');
  const titleEl   = document.getElementById('cal-month-title');
  const prevBtn   = document.getElementById('cal-btn-prev');

  if (titleEl) {
    titleEl.textContent = `${CAL_MONTH_NAMES[calCurrentMonth]} ${calCurrentYear}`;
  }

  const now = new Date();
  const todayYear  = now.getFullYear();
  const todayMonth = now.getMonth();
  const todayDay   = now.getDate();
  const todayStart = new Date(todayYear, todayMonth, todayDay);

  // Disable prev button if already on or before current month
  if (prevBtn) {
    const isPastMonth = (calCurrentYear < todayYear) || (calCurrentYear === todayYear && calCurrentMonth <= todayMonth);
    // Allow seeing current month, but prevent navigating to past months
    prevBtn.disabled = isPastMonth;
  }

  if (!container) return;

  const firstDayOfWeek = new Date(calCurrentYear, calCurrentMonth, 1).getDay(); // 0-6 (Sun-Sat)
  const daysInMonth    = new Date(calCurrentYear, calCurrentMonth + 1, 0).getDate();
  const daysInPrevMonth = new Date(calCurrentYear, calCurrentMonth, 0).getDate();

  let html = '';

  // 1. Previous month overflow days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const prevDayNum = daysInPrevMonth - i;
    html += `<div class="cal-day-cell other-month disabled" aria-disabled="true"><span>${prevDayNum}</span></div>`;
  }

  // 2. Current month days
  for (let day = 1; day <= daysInMonth; day++) {
    const cellDate = new Date(calCurrentYear, calCurrentMonth, day);
    const iso = `${calCurrentYear}-${String(calCurrentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isPast = cellDate < todayStart;
    const isToday = (calCurrentYear === todayYear && calCurrentMonth === todayMonth && day === todayDay);
    const isSelected = (iso === calDraftDate);

    let classes = ['cal-day-cell'];
    if (isPast) classes.push('disabled');
    if (isToday) classes.push('today');
    if (isSelected) classes.push('selected');

    const dotHtml = !isPast ? '<span class="cal-avail-dot" aria-hidden="true"></span>' : '';
    const ariaLabel = `${day} ${CAL_MONTH_NAMES[calCurrentMonth]} ${calCurrentYear}${isToday ? ' (Today)' : ''}`;

    html += `
      <button type="button" 
              class="${classes.join(' ')}" 
              data-date="${iso}"
              ${isPast ? 'disabled aria-disabled="true"' : `aria-label="${ariaLabel}"`}
              ${isSelected ? 'aria-selected="true"' : ''}>
        <span>${day}</span>
        ${dotHtml}
      </button>
    `;
  }

  // 3. Next month overflow days (fill out remaining cells to 35 or 42 grid total)
  const totalRendered = firstDayOfWeek + daysInMonth;
  const targetCells = totalRendered > 35 ? 42 : 35;
  const remaining = targetCells - totalRendered;

  for (let nextDay = 1; nextDay <= remaining; nextDay++) {
    html += `<div class="cal-day-cell other-month disabled" aria-disabled="true"><span>${nextDay}</span></div>`;
  }

  container.innerHTML = html;

  // Bind day cell click events
  container.querySelectorAll('.cal-day-cell:not(.disabled):not(.other-month)').forEach(cell => {
    cell.addEventListener('click', () => {
      const selectedIso = cell.dataset.date;
      if (selectedIso) {
        // Reset active state on quick chips if manual date clicked
        document.querySelectorAll('.cal-chip').forEach(c => c.classList.remove('active'));
        selectCalendarDraftDate(selectedIso);
        renderCalendarGrid();
      }
    });
  });
}

// ============================================================
// MODAL HELPERS
// ============================================================
function openModal(id) {
  document.getElementById(id)?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('open');
  document.body.style.overflow = '';
  pendingCancelId     = null;
  pendingRescheduleId = null;
}

function closeAllModals() {
  document.querySelectorAll('.appt-modal-backdrop').forEach(m => m.classList.remove('open'));
  document.body.style.overflow = '';
  pendingCancelId     = null;
  pendingRescheduleId = null;
}

// ============================================================
// TOAST NOTIFICATION
// ============================================================
let toastTimer = null;

function showToast(message, type = 'success') {
  let toast = document.getElementById('appt-toast-el');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'appt-toast-el';
    toast.className = 'appt-toast';
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="appt-toast-icon ${type}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          ${type === 'success' ? '<polyline points="20 6 9 17 4 12"></polyline>' :
            type === 'warning' ? '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line>' :
            '<circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>'}
        </svg>
      </span>
      <span id="appt-toast-text">${message}</span>
    `;
    document.body.appendChild(toast);
  }

  // Update content
  toast.className = `appt-toast ${type}`;
  const iconEl = toast.querySelector('.appt-toast-icon');
  if (iconEl) iconEl.className = `appt-toast-icon ${type}`;
  const textEl = document.getElementById('appt-toast-text');
  if (textEl) textEl.textContent = message;

  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
