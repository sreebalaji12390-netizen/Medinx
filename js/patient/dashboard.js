/**
 * MEDINEXUS — PATIENT DASHBOARD CONTROLLER
 * Vanilla ES6 Module (PRD Section 11, 12, 13)
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { 
  PATIENT_DATA, 
  HEALTH_SNAPSHOT, 
  UPCOMING_APPOINTMENTS, 
  RECENT_ACTIVITIES, 
  HEALTH_JOURNEY, 
  NOTIFICATIONS 
} from '../mock-data.js';
import { showToast } from '../toast.js';
import { initHeaderNotifications } from '../notifications.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. ROUTE GUARD: Ensure authenticated Patient session
  if (!guardRoute('patient')) {
    return;
  }

  // 2. RETRIEVE CURRENT USER SESSION
  const sessionUser = getCurrentUser() || PATIENT_DATA;
  const patient = { ...PATIENT_DATA, ...sessionUser };

  // 3. INITIALIZE DASHBOARD COMPONENTS
  initHeaderGreeting(patient);
  initMobileDrawer();
  initNotificationsDropdown();
  initLogoutHandlers();
  initSymptomChips();
  animateHealthScoreRing();

  // Welcome Toast
  setTimeout(() => {
    showToast({
      title: `Welcome back, ${patient.name}`,
      message: 'Your health records & telemetry are updated and synchronized.',
      type: 'info',
      duration: 3500
    });
  }, 400);
});

/**
 * Updates greeting and dynamic user name in header and profile badge.
 */
function initHeaderGreeting(patient) {
  const greetingEl = document.getElementById('header-greeting-name');
  if (greetingEl) {
    const firstName = patient.name ? patient.name.split(' ')[0] : 'Alex';
    greetingEl.textContent = `Good morning, ${firstName} 👋`;
  }

  const badgeNameEl = document.getElementById('header-badge-name');
  if (badgeNameEl) {
    badgeNameEl.textContent = patient.name || 'Alex Johnson';
  }

  const badgeIdEl = document.getElementById('header-badge-id');
  if (badgeIdEl) {
    badgeIdEl.textContent = patient.id || 'MN-10284';
  }
}

/**
 * Mobile Sidebar Drawer Toggle & Backdrop.
 */
function initMobileDrawer() {
  const hamburgerBtn = document.getElementById('btn-hamburger-menu');
  const sidebar = document.getElementById('app-sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const closeBtn = document.getElementById('btn-sidebar-close');

  const openDrawer = () => {
    if (sidebar) sidebar.classList.add('drawer-open');
    if (backdrop) backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    if (sidebar) sidebar.classList.remove('drawer-open');
    if (backdrop) backdrop.classList.remove('active');
    document.body.style.overflow = '';
  };

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  // Close drawer on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar && sidebar.classList.contains('drawer-open')) {
      closeDrawer();
    }
  });
}

/**
 * Header Notifications Dropdown Toggle & Central System.
 */
function initNotificationsDropdown() {
  initHeaderNotifications();
}

/**
 * Animated SVG Health Score Progress Ring.
 */
function animateHealthScoreRing() {
  const ring = document.getElementById('health-score-ring');
  if (ring) {
    // Circumference = 2 * PI * 26 ≈ 163.36
    const circumference = 163.36;
    const score = HEALTH_SNAPSHOT.healthScore.score || 92;
    const offset = circumference - (score / 100) * circumference;

    ring.style.strokeDasharray = `${circumference}`;
    ring.style.strokeDashoffset = `${circumference}`;

    setTimeout(() => {
      ring.style.strokeDashoffset = `${offset}`;
    }, 250);
  }
}

/**
 * Interactive Symptom Chips in AI Promo Card.
 */
function initSymptomChips() {
  const chips = document.querySelectorAll('.ai-symptom-chip');
  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const symptom = chip.getAttribute('data-symptom') || chip.textContent.trim();
      showToast({
        title: 'AI Symptom Selected',
        message: `Routing to Medinexus AI Assistant with focus on "${symptom}"...`,
        type: 'info',
        duration: 2500
      });
      setTimeout(() => {
        window.location.href = `ai-assistant.html?topic=${encodeURIComponent(symptom)}`;
      }, 500);
    });
  });
}

/**
 * Logout confirmation and state cleanup.
 */
function initLogoutHandlers() {
  const logoutBtns = document.querySelectorAll('.btn-logout-trigger');
  logoutBtns.forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      showToast({
        title: 'Logging Out',
        message: 'Your patient session has been securely ended.',
        type: 'info',
        duration: 1500
      });
      setTimeout(() => {
        logout('login.html');
      }, 350);
    });
  });
}
