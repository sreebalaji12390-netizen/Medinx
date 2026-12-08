/**
 * MEDINEXUS — FIND A DOCTOR PAGE CONTROLLER
 * Phase 4.3 — Client-side filtering, search, modal, and booking flow
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { DOCTORS_DATA } from '../doctors-data.js';
import { initHeaderNotifications } from '../notifications.js';

// ============================================================
// STATE
// ============================================================
let activeFilters = {
  query:        '',
  specialty:    '',
  availability: '',
  consultation: '',
  rating:       0
};

let sortOrder = 'recommended';
let activeDoctorId = null;

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  if (!guardRoute('patient')) return;

  const sessionUser = getCurrentUser() || PATIENT_DATA;
  const patient = { ...PATIENT_DATA, ...sessionUser };

  initHeaderBadge(patient);
  initMobileDrawer();
  initHeaderNotifications();
  initLogoutHandlers();
  initSearch();
  initFilters();
  initSort();
  initClearFilters();
  renderDoctors(DOCTORS_DATA);
  initProfileModal();
});

// ============================================================
// HEADER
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
function initNotificationsDropdown() {
  const btn      = document.getElementById('btn-header-notif');
  const dropdown = document.getElementById('header-notif-dropdown');
  if (!btn || !dropdown) return;

  btn.addEventListener('click', e => {
    e.stopPropagation();
    dropdown.classList.toggle('active');
  });
  document.addEventListener('click', e => {
    if (!dropdown.contains(e.target) && !btn.contains(e.target)) {
      dropdown.classList.remove('active');
    }
  });
}

// ============================================================
// LOGOUT
// ============================================================
function initLogoutHandlers() {
  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', () => logout('login.html'));
  });
}

// ============================================================
// SEARCH
// ============================================================
function initSearch() {
  const input   = document.getElementById('doctors-search-input');
  const searchBtn = document.getElementById('doctors-search-btn');

  if (input) {
    input.addEventListener('input', () => {
      activeFilters.query = input.value.trim().toLowerCase();
      applyFiltersAndRender();
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') applyFiltersAndRender();
    });
  }

  if (searchBtn) {
    searchBtn.addEventListener('click', () => {
      activeFilters.query = input ? input.value.trim().toLowerCase() : '';
      applyFiltersAndRender();
    });
  }
}

// ============================================================
// FILTERS
// ============================================================
function initFilters() {
  const filterMap = [
    { id: 'filter-specialty',    key: 'specialty' },
    { id: 'filter-availability', key: 'availability' },
    { id: 'filter-consultation', key: 'consultation' },
    { id: 'filter-rating',       key: 'rating', transform: v => parseFloat(v) || 0 }
  ];

  filterMap.forEach(({ id, key, transform }) => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', () => {
        activeFilters[key] = transform ? transform(el.value) : el.value;
        applyFiltersAndRender();
      });
    }
  });
}

// ============================================================
// SORT
// ============================================================
function initSort() {
  const sortEl = document.getElementById('doctors-sort');
  if (sortEl) {
    sortEl.addEventListener('change', () => {
      sortOrder = sortEl.value;
      applyFiltersAndRender();
    });
  }
}

// ============================================================
// CLEAR FILTERS
// ============================================================
function initClearFilters() {
  document.querySelectorAll('.clear-filters-action').forEach(btn => {
    btn.addEventListener('click', () => {
      activeFilters = { query: '', specialty: '', availability: '', consultation: '', rating: 0 };

      const searchInput = document.getElementById('doctors-search-input');
      if (searchInput) searchInput.value = '';

      ['filter-specialty', 'filter-availability', 'filter-consultation', 'filter-rating'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
      });

      const sortEl = document.getElementById('doctors-sort');
      if (sortEl) { sortEl.value = 'recommended'; sortOrder = 'recommended'; }

      applyFiltersAndRender();
    });
  });
}

// ============================================================
// FILTER + SORT LOGIC
// ============================================================
function applyFiltersAndRender() {
  let results = [...DOCTORS_DATA];

  // Full-text search
  if (activeFilters.query) {
    const q = activeFilters.query;
    results = results.filter(doc => {
      return (
        doc.name.toLowerCase().includes(q)        ||
        doc.specialty.toLowerCase().includes(q)    ||
        doc.hospital.toLowerCase().includes(q)     ||
        doc.about.toLowerCase().includes(q)        ||
        (doc.keywords || []).some(kw => kw.includes(q)) ||
        doc.expertise.some(ex => ex.toLowerCase().includes(q))
      );
    });
  }

  // Specialty filter
  if (activeFilters.specialty) {
    results = results.filter(doc => doc.specialtyKey === activeFilters.specialty);
  }

  // Availability filter
  if (activeFilters.availability) {
    if (activeFilters.availability === 'today') {
      results = results.filter(doc => doc.availability === 'today');
    } else if (activeFilters.availability === 'week') {
      results = results.filter(doc => doc.availability === 'today' || doc.availability === 'tomorrow' || doc.availability === 'week');
    }
  }

  // Consultation type filter
  if (activeFilters.consultation) {
    results = results.filter(doc => doc.consultationTypes.includes(activeFilters.consultation));
  }

  // Rating filter
  if (activeFilters.rating > 0) {
    results = results.filter(doc => doc.rating >= activeFilters.rating);
  }

  // Sorting
  if (sortOrder === 'rating') {
    results.sort((a, b) => b.rating - a.rating);
  } else if (sortOrder === 'experience') {
    results.sort((a, b) => b.experience - a.experience);
  } else if (sortOrder === 'available') {
    const order = { today: 0, tomorrow: 1, week: 2 };
    results.sort((a, b) => (order[a.availability] || 3) - (order[b.availability] || 3));
  }
  // 'recommended' keeps original order

  renderDoctors(results);
}

// ============================================================
// RENDER DOCTOR CARDS
// ============================================================
function renderDoctors(list) {
  const grid      = document.getElementById('doctors-grid');
  const emptyEl   = document.getElementById('doctors-empty-state');
  const countEl   = document.getElementById('doctors-result-count');

  if (!grid) return;

  // Update count
  if (countEl) {
    countEl.innerHTML = `<span>${list.length}</span> Doctor${list.length !== 1 ? 's' : ''} Found`;
  }

  // Empty state
  if (list.length === 0) {
    grid.innerHTML = '';
    emptyEl?.classList.add('visible');
    return;
  }

  emptyEl?.classList.remove('visible');
  grid.innerHTML = list.map(doc => buildDoctorCardHTML(doc)).join('');

  // Bind card button events
  grid.querySelectorAll('.btn-view-profile').forEach(btn => {
    btn.addEventListener('click', () => openProfileModal(btn.dataset.docId));
  });

  grid.querySelectorAll('.btn-book-appt').forEach(btn => {
    btn.addEventListener('click', () => handleBookAppointment(btn.dataset.docId));
  });
}

function buildDoctorCardHTML(doc) {
  const consultBadges = doc.consultationTypes.map(type => {
    if (type === 'video') {
      return `<span class="consult-badge video">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2"></rect></svg>
        Video
      </span>`;
    } else {
      return `<span class="consult-badge inperson">
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
        In-Person
      </span>`;
    }
  }).join('');

  const availClass = doc.availability;

  return `
    <article class="doctor-card" role="listitem" aria-label="Doctor: ${doc.name}">
      <div class="doctor-card-header">
        <div class="doctor-avatar ${doc.avatarClass}" aria-hidden="true">${doc.initials}</div>
        <div class="doctor-info-top">
          <h3 class="doctor-name">${doc.name}</h3>
          <p class="doctor-specialty">${doc.specialty}</p>
          <div class="doctor-meta-row">
            <span class="doctor-exp-badge">
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"></circle><path d="M12 12c-4.418 0-8 1.79-8 4v2h16v-2c0-2.21-3.582-4-8-4z"></path></svg>
              ${doc.experience}+ yrs
            </span>
            <div class="doctor-rating-row" aria-label="Rating: ${doc.rating} out of 5">
              <span class="doctor-rating-star">★</span>
              <span class="doctor-rating-val">${doc.rating}</span>
              <span class="doctor-rating-count">(${doc.reviews})</span>
            </div>
          </div>
        </div>
      </div>

      <div class="doctor-card-body">
        <div class="doctor-detail-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>
          <span>${doc.hospital}</span>
        </div>

        <div class="doctor-detail-row">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"></rect><line x1="8" y1="21" x2="16" y2="21"></line><line x1="12" y1="17" x2="12" y2="21"></line></svg>
          <div class="doctor-consult-badges">${consultBadges}</div>
        </div>

        <div class="doctor-detail-row">
          <div class="doctor-availability">
            <span class="avail-dot ${availClass}" aria-hidden="true"></span>
            <span class="avail-text ${availClass}">${doc.availabilityLabel}</span>
          </div>
          &nbsp;·&nbsp;
          <div class="doctor-fee-row">
            <span class="doctor-fee-amount">$${doc.fee}</span>
            <span class="doctor-fee-label">/ visit</span>
          </div>
        </div>
      </div>

      <div class="doctor-card-footer">
        <button class="btn-view-profile" data-doc-id="${doc.id}" aria-label="View profile for ${doc.name}">
          View Profile
        </button>
        <button class="btn-book-appt" data-doc-id="${doc.id}" aria-label="Book appointment with ${doc.name}">
          Book Appointment
        </button>
      </div>
    </article>
  `;
}

// ============================================================
// PROFILE MODAL
// ============================================================
function initProfileModal() {
  const backdrop = document.getElementById('doctor-modal-backdrop');
  const closeBtn = document.getElementById('modal-close-btn');

  if (!backdrop) return;

  // Close on backdrop click
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) closeProfileModal();
  });

  // Close button
  closeBtn?.addEventListener('click', closeProfileModal);

  // Escape key
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeProfileModal();
  });
}

function openProfileModal(docId) {
  const doc = DOCTORS_DATA.find(d => d.id === docId);
  if (!doc) return;

  activeDoctorId = docId;

  const backdrop = document.getElementById('doctor-modal-backdrop');
  if (!backdrop) return;

  // Build modal content
  const qualList = doc.qualifications.map(q => `<li style="margin-bottom: 4px;">${q}</li>`).join('');
  const expertTags = doc.expertise.map(ex => `<span class="modal-tag">${ex}</span>`).join('');
  const consultBadges = doc.consultationTypes.map(type => {
    const label = type === 'video' ? '🎥 Video Consultation' : '🏥 In-Person Visit';
    return `<span class="consult-badge ${type}" style="font-size: 0.75rem; padding: 5px 12px;">${label}</span>`;
  }).join('');
  const slotBtns = doc.slots.map(s => `<button class="modal-slot" type="button" aria-label="Select ${s} slot">${s}</button>`).join('');

  const modalBody = document.getElementById('modal-dynamic-body');
  if (modalBody) {
    modalBody.innerHTML = `
      <div class="modal-doctor-hero">
        <div class="modal-doctor-avatar ${doc.avatarClass}" aria-hidden="true">${doc.initials}</div>
        <div class="modal-doctor-info">
          <h2>${doc.name}</h2>
          <p class="specialty">${doc.specialty} · ${doc.experience}+ years</p>
          <div class="modal-rating-row">
            <span>★</span>
            <span class="rating-val">${doc.rating}</span>
            <span class="review-cnt">(${doc.reviews} reviews)</span>
            <span style="color: var(--text-muted); margin: 0 4px;">·</span>
            <span style="font-size: 0.78rem; color: var(--text-secondary);">${doc.hospital}</span>
          </div>
        </div>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">About</h4>
        <p>${doc.about}</p>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">Key Information</h4>
        <div class="modal-info-grid">
          <div class="modal-info-item">
            <div class="label">Specialty</div>
            <div class="value">${doc.specialty}</div>
          </div>
          <div class="modal-info-item">
            <div class="label">Experience</div>
            <div class="value">${doc.experience}+ Years</div>
          </div>
          <div class="modal-info-item">
            <div class="label">Consultation Fee</div>
            <div class="value">$${doc.fee} / visit</div>
          </div>
          <div class="modal-info-item">
            <div class="label">Availability</div>
            <div class="value">${doc.availabilityLabel}</div>
          </div>
        </div>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">Qualifications</h4>
        <ul style="margin: 0; padding-left: 18px; color: var(--text-secondary); font-size: 0.84rem; line-height: 1.7;">
          ${qualList}
        </ul>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">Areas of Expertise</h4>
        <div class="modal-expertise-tags">${expertTags}</div>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">Consultation Type</h4>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">${consultBadges}</div>
      </div>

      <div class="modal-section">
        <h4 class="modal-section-title">Available Slots (Demo)</h4>
        <div class="modal-slots-grid">${slotBtns}</div>
      </div>

      <div class="modal-book-row">
        <div class="modal-fee-display">
          <span class="amount">$${doc.fee}</span>
          <span class="fee-note">Consultation fee · Demo pricing</span>
        </div>
        <button class="modal-btn-book" id="modal-book-btn" data-doc-id="${doc.id}" type="button">
          Book Appointment →
        </button>
      </div>
    `;

    // Slot toggle behavior
    modalBody.querySelectorAll('.modal-slot').forEach(btn => {
      btn.addEventListener('click', () => {
        modalBody.querySelectorAll('.modal-slot').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    // Modal book button
    const bookBtn = document.getElementById('modal-book-btn');
    bookBtn?.addEventListener('click', () => {
      closeProfileModal();
      handleBookAppointment(doc.id);
    });
  }

  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeProfileModal() {
  const backdrop = document.getElementById('doctor-modal-backdrop');
  backdrop?.classList.remove('open');
  backdrop?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  activeDoctorId = null;
}

// ============================================================
// BOOK APPOINTMENT HANDLER (Phase 4.3 → 4.4 Bridge)
// ============================================================
function handleBookAppointment(docId) {
  const doc = DOCTORS_DATA.find(d => d.id === docId);
  if (!doc) return;

  // Save selected doctor to sessionStorage for Phase 4.4
  sessionStorage.setItem('medinexus_selected_doctor', JSON.stringify({
    id: doc.id,
    name: doc.name,
    specialty: doc.specialty,
    hospital: doc.hospital,
    fee: doc.fee,
    avatarClass: doc.avatarClass,
    initials: doc.initials
  }));

  // If appointments page exists and is implemented, navigate there
  // For now, show a polished notice while Phase 4.4 is pending
  const appointmentsUrl = 'appointments.html';

  showBookingNotice(doc.name, appointmentsUrl);
}

function showBookingNotice(doctorName, targetUrl) {
  let notice = document.getElementById('booking-notice-toast');
  if (!notice) {
    notice = document.createElement('div');
    notice.id = 'booking-notice-toast';
    notice.className = 'booking-notice';
    notice.role = 'status';
    notice.innerHTML = `
      <span class="booking-notice-icon">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
      </span>
      <span id="booking-notice-text">Appointment flow opening soon...</span>
    `;
    document.body.appendChild(notice);
  }

  const textEl = document.getElementById('booking-notice-text');
  if (textEl) {
    textEl.textContent = `Booking with ${doctorName} — Navigating to Appointments`;
  }

  notice.classList.add('show');

  setTimeout(() => {
    notice.classList.remove('show');
    // Navigate to appointments page after brief delay
    setTimeout(() => {
      window.location.href = targetUrl;
    }, 400);
  }, 1800);
}
