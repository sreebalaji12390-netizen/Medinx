/**
 * MEDINEXUS — SETTINGS PAGE CONTROLLER
 * Phase 4.9 — Complete, Fully Functional Settings Experience & Global Theming
 *
 * Architecture:
 *  - Centralized settings state via localStorage key: 'medinexus_settings'
 *  - Global theme persistence via theme.js & localStorage key: 'medinexus-theme'
 *  - All sections are self-contained init functions
 *  - Modals are managed by openModal / closeModal helpers
 *  - Reuses: toast.js, auth.js, storage.js, notifications.js, theme.js
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { Storage } from '../storage.js';
import { showToast } from '../toast.js';
import { initHeaderNotifications } from '../notifications.js';
import { getSavedTheme, setTheme, applyTheme } from '../theme.js';

// ============================================================
// STORAGE KEY & DEFAULT STATE
// ============================================================
const SETTINGS_KEY = 'medinexus_settings';

const DEFAULT_SETTINGS = {
  account: {
    name:       'Alex Johnson',
    email:      'patient@medinexus.demo',
    phone:      '+1 (555) 234-8901',
    dob:        '2002-05-15',
    gender:     'male',
    emergencyName:     'Sarah Johnson',
    emergencyRelation: 'Sister',
    emergencyPhone:    '+1 (555) 890-1234'
  },
  notifications: {
    appointmentReminders:   true,
    doctorConsultation:     true,
    medicationReminders:    true,
    labReports:             true,
    healthRecords:          true,
    timelineUpdates:        false,
    aiNotifications:        false,
    emailNotifications:     true,
    smsNotifications:       false,
    pushNotifications:      false,
    loginActivity:          true,
    passwordChange:         true,
    browserNotifications:   false,
    securityAlerts:         true,
    promotional:            false
  },
  appearance: {
    theme:      getSavedTheme() || 'dark',
    textSize:   'medium',
    density:    'comfortable',
    animations: 'full'
  },
  ai: {
    enabled:       true,
    safetyNotices: true,
    saveHistory:   false,
    responseStyle: 'balanced',
    language:      'app'
  },
  privacy: {
    shareHealthData:       true,
    shareAnalytics:        false,
    personalizedRecs:      true,
    rememberPrefs:         true,
    personalizedContent:   true
  },
  security: {
    twoFAEnabled: false
  },
  healthPrefs: {
    units:       'metric',
    temperature: 'fahrenheit',
    weight:      'kg',
    height:      'cm',
    language:    'english',
    timezone:    'auto'
  },
  accessibility: {
    largerText:    false,
    highContrast:  false,
    reducedMotion: false,
    keyboardNav:   true,
    screenReader:  false
  },
  connectedServices: {
    calendar:         false,
    healthDevice:     false,
    emailNotif:       false
  }
};

// ============================================================
// SETTINGS STATE MANAGER
// ============================================================
function loadSettings() {
  const stored = Storage.get(SETTINGS_KEY);
  if (!stored) {
    const fresh = structuredClone(DEFAULT_SETTINGS);
    fresh.appearance.theme = getSavedTheme();
    return fresh;
  }
  // Deep merge so new keys from updates always exist
  const merged = structuredClone(DEFAULT_SETTINGS);
  for (const cat in stored) {
    if (merged[cat] && typeof stored[cat] === 'object') {
      Object.assign(merged[cat], stored[cat]);
    }
  }
  merged.appearance.theme = getSavedTheme();
  return merged;
}

function saveSettings(settings) {
  Storage.set(SETTINGS_KEY, settings);
}

let SETTINGS = loadSettings();

// ============================================================
// DOM-READY INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  const auth = Storage.get('medinexus_auth');
  if (!auth || !auth.isAuthenticated) {
    // If not authed, try fallback demo auth
    const storedAuth = Storage.get('medinexus_auth');
    if (!storedAuth?.isAuthenticated) {
      Storage.set('medinexus_auth', {
        isAuthenticated: true,
        user: PATIENT_DATA,
        role: 'patient'
      });
    }
  }
  if (!guardRoute('patient')) return;

  initHeaderProfile();
  initHeaderNotifications();
  initSidebar();
  initSettingsNav();

  // Section inits
  initAccountSection();
  initNotificationsSection();
  initAppearanceSection();
  initAISection();
  initPrivacySection();
  initSecuritySection();
  initHealthPrefsSection();
  initAccessibilitySection();
  initDataSection();
  initConnectedServicesSection();
  initHelpSection();
  initAboutSection();
  initDangerZone();

  // Apply appearance & accessibility settings on load
  applyAppearance(SETTINGS.appearance);
  applyAccessibility(SETTINGS.accessibility);
});

// ============================================================
// HEADER & PROFILE
// ============================================================
function initHeaderProfile() {
  const user = getCurrentUser() || PATIENT_DATA;
  const nameEl = document.getElementById('header-badge-name');
  const idEl   = document.getElementById('header-badge-id');
  if (nameEl) nameEl.textContent = user.name || PATIENT_DATA.name;
  if (idEl)   idEl.textContent   = user.id   || PATIENT_DATA.id;

  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', () => { logout(); window.location.href = 'login.html'; });
  });
}

// ============================================================
// SIDEBAR MOBILE DRAWER
// ============================================================
function initSidebar() {
  const hamburger = document.getElementById('btn-hamburger-menu');
  const sidebar   = document.getElementById('app-sidebar');
  const backdrop  = document.getElementById('sidebar-backdrop');
  const closeBtn  = document.getElementById('btn-sidebar-close');

  const open  = () => { sidebar?.classList.add('mobile-open', 'drawer-open'); backdrop?.classList.add('visible', 'active'); document.body.style.overflow = 'hidden'; };
  const close = () => { sidebar?.classList.remove('mobile-open', 'drawer-open'); backdrop?.classList.remove('visible', 'active'); document.body.style.overflow = ''; };

  hamburger?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
}

// ============================================================
// SETTINGS CATEGORY NAV & SECTION SWITCHER
// ============================================================
function initSettingsNav() {
  const navItems = document.querySelectorAll('.settings-nav-item[data-section], .settings-nav-mobile-item[data-section]');
  const sections = document.querySelectorAll('.settings-section[id]');

  // Click to navigate / switch section
  navItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const sectionId = item.dataset.section;
      const target = document.getElementById(sectionId);
      if (target) {
        setActiveNav(sectionId);
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Scrollspy observer to highlight active section as user scrolls
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveNav(entry.target.id);
        }
      });
    }, { rootMargin: '-15% 0px -65% 0px', threshold: 0.1 });

    sections.forEach(sec => observer.observe(sec));
  }
}

function setActiveNav(sectionId) {
  document.querySelectorAll('.settings-nav-item, .settings-nav-mobile-item').forEach(item => {
    const isTarget = item.dataset.section === sectionId;
    item.classList.toggle('active', isTarget);
  });
}

// ============================================================
// MODAL HELPERS
// ============================================================
function openModal(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
  overlay.querySelector('.settings-modal-close, .modal-cancel-btn')?.focus();

  // Escape key
  const onKey = (e) => { if (e.key === 'Escape') closeModal(id, onKey); };
  overlay._onKey = onKey;
  document.addEventListener('keydown', onKey);

  // Click outside
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(id, onKey); }, { once: true });
}

function closeModal(id, onKeyHandler) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  if (onKeyHandler) document.removeEventListener('keydown', onKeyHandler);
  else if (overlay._onKey) { document.removeEventListener('keydown', overlay._onKey); delete overlay._onKey; }
}

function wireModalClose(modalId) {
  const overlay = document.getElementById(modalId);
  if (!overlay) return;
  overlay.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(modalId));
  });
}

// ============================================================
// 1. ACCOUNT & PROFILE
// ============================================================
function initAccountSection() {
  const acc = SETTINGS.account;

  // Populate avatar
  const avatarEl = document.getElementById('settings-avatar-initials');
  const avatarNameEl = document.getElementById('settings-avatar-name');
  const avatarIdEl   = document.getElementById('settings-avatar-patient-id');
  if (avatarEl) avatarEl.textContent = getInitials(acc.name);
  if (avatarNameEl) avatarNameEl.textContent = acc.name;
  if (avatarIdEl) avatarIdEl.textContent = PATIENT_DATA.id;

  // Populate form fields
  setField('acc-name',      acc.name);
  setField('acc-email',     acc.email);
  setField('acc-phone',     acc.phone);
  setField('acc-dob',       acc.dob);
  setSelect('acc-gender',   acc.gender);
  setField('acc-emergency-name',     acc.emergencyName);
  setField('acc-emergency-relation', acc.emergencyRelation);
  setField('acc-emergency-phone',    acc.emergencyPhone);

  // Disable form by default (view mode)
  setFormEditable('account-form', false);

  // Edit button
  document.getElementById('btn-edit-profile')?.addEventListener('click', () => {
    setFormEditable('account-form', true);
    document.getElementById('btn-edit-profile')?.classList.add('hidden-btn');
    document.getElementById('settings-account-actions')?.classList.remove('hidden-btn');
    document.getElementById('acc-name')?.focus();
  });

  // Cancel
  document.getElementById('btn-cancel-profile')?.addEventListener('click', () => {
    populateAccountForm(SETTINGS.account);
    setFormEditable('account-form', false);
    document.getElementById('btn-edit-profile')?.classList.remove('hidden-btn');
    document.getElementById('settings-account-actions')?.classList.add('hidden-btn');
    clearAccountErrors();
  });

  // Save
  document.getElementById('btn-save-profile')?.addEventListener('click', () => {
    if (!validateAccountForm()) return;

    const updated = {
      name:               getFieldVal('acc-name'),
      email:              getFieldVal('acc-email'),
      phone:              getFieldVal('acc-phone'),
      dob:                getFieldVal('acc-dob'),
      gender:             getSelectVal('acc-gender'),
      emergencyName:      getFieldVal('acc-emergency-name'),
      emergencyRelation:  getFieldVal('acc-emergency-relation'),
      emergencyPhone:     getFieldVal('acc-emergency-phone')
    };

    SETTINGS.account = updated;
    saveSettings(SETTINGS);

    // Update avatar
    if (avatarEl) avatarEl.textContent = getInitials(updated.name);
    if (avatarNameEl) avatarNameEl.textContent = updated.name;

    setFormEditable('account-form', false);
    document.getElementById('btn-edit-profile')?.classList.remove('hidden-btn');
    document.getElementById('settings-account-actions')?.classList.add('hidden-btn');

    showToast({ title: 'Profile Updated', message: 'Your profile has been saved successfully.', type: 'success' });
  });

  // Change avatar modal
  document.getElementById('btn-change-avatar')?.addEventListener('click', () => openModal('modal-avatar'));
  wireModalClose('modal-avatar');

  // Avatar initial picker
  document.querySelectorAll('.avatar-color-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.avatar-color-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      const color = opt.dataset.color;
      const circle = document.getElementById('settings-avatar-circle');
      if (circle) circle.style.background = color;
      showToast({ message: 'Avatar style updated.', type: 'success' });
      closeModal('modal-avatar');
    });
  });
}

function validateAccountForm() {
  clearAccountErrors();
  let valid = true;

  const name = getFieldVal('acc-name');
  if (!name.trim()) { showFieldError('err-acc-name', 'Name is required.'); valid = false; }

  const email = getFieldVal('acc-email');
  if (!email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    showFieldError('err-acc-email', 'Please enter a valid email address.'); valid = false;
  }

  const phone = getFieldVal('acc-phone');
  if (!phone.trim() || !/[\d\s\+\-\(\)]{7,}/.test(phone)) {
    showFieldError('err-acc-phone', 'Please enter a valid phone number.'); valid = false;
  }

  return valid;
}

function clearAccountErrors() {
  document.querySelectorAll('.settings-field-error').forEach(el => el.classList.remove('visible'));
  document.querySelectorAll('.settings-input.error').forEach(el => el.classList.remove('error'));
}

function showFieldError(errId, msg) {
  const el = document.getElementById(errId);
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  el.previousElementSibling?.classList.add('error');
}

function populateAccountForm(acc) {
  setField('acc-name', acc.name);
  setField('acc-email', acc.email);
  setField('acc-phone', acc.phone);
  setField('acc-dob', acc.dob);
  setSelect('acc-gender', acc.gender);
  setField('acc-emergency-name', acc.emergencyName);
  setField('acc-emergency-relation', acc.emergencyRelation);
  setField('acc-emergency-phone', acc.emergencyPhone);
}

function setFormEditable(formId, editable) {
  const form = document.getElementById(formId);
  if (!form) return;
  form.querySelectorAll('input, select, textarea').forEach(el => {
    el.disabled = !editable;
  });
}

function getInitials(name) {
  return (name || 'AJ').split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
}

function setField(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function setSelect(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function getFieldVal(id) {
  return document.getElementById(id)?.value || '';
}

function getSelectVal(id) {
  return document.getElementById(id)?.value || '';
}

// ============================================================
// 2. NOTIFICATIONS SECTION
// ============================================================
function initNotificationsSection() {
  // All keys — union of DEFAULT_SETTINGS and the HTML toggle IDs present
  const keys = Object.keys(DEFAULT_SETTINGS.notifications);

  // Ensure all keys exist in live settings (forward-compat merge)
  keys.forEach(key => {
    if (SETTINGS.notifications[key] === undefined) {
      SETTINGS.notifications[key] = DEFAULT_SETTINGS.notifications[key];
    }
  });

  // Helper: sync all toggle UI from SETTINGS
  function renderToggles() {
    keys.forEach(key => {
      const toggle = document.getElementById(`notif-toggle-${key}`);
      if (toggle) toggle.checked = !!SETTINGS.notifications[key];
    });
  }

  // Helper: read current UI toggle state into a plain object
  function readTogglesFromUI() {
    const result = {};
    keys.forEach(key => {
      const toggle = document.getElementById(`notif-toggle-${key}`);
      if (toggle) result[key] = toggle.checked;
    });
    return result;
  }

  // Initial render
  renderToggles();

  // Wire individual toggle change — no auto-save; only save on button click
  // (Keep for real-time feedback — saves immediately on change)
  keys.forEach(key => {
    const toggle = document.getElementById(`notif-toggle-${key}`);
    toggle?.addEventListener('change', () => {
      SETTINGS.notifications[key] = toggle.checked;
    });
  });

  // Enable All
  document.getElementById('btn-notif-enable-all')?.addEventListener('click', () => {
    keys.forEach(key => {
      SETTINGS.notifications[key] = true;
    });
    renderToggles();
    showToast({ title: 'All Notifications Enabled', message: 'Click Save Changes to persist your selection.', type: 'info' });
  });

  // Disable All
  document.getElementById('btn-notif-disable-all')?.addEventListener('click', () => {
    keys.forEach(key => {
      SETTINGS.notifications[key] = false;
    });
    renderToggles();
    showToast({ message: 'All notifications disabled. Click Save Changes to persist.', type: 'info' });
  });

  // Save Changes
  document.getElementById('btn-save-notif-settings')?.addEventListener('click', () => {
    // Read current UI state into settings
    const uiState = readTogglesFromUI();
    Object.assign(SETTINGS.notifications, uiState);
    saveSettings(SETTINGS);
    showToast({ title: 'Saved', message: 'Notification preferences saved successfully.', type: 'success' });
  });

  // Reset to Default
  document.getElementById('btn-reset-notif-settings')?.addEventListener('click', () => {
    Object.assign(SETTINGS.notifications, DEFAULT_SETTINGS.notifications);
    saveSettings(SETTINGS);
    renderToggles();
    showToast({ title: 'Reset', message: 'Notification preferences reset to defaults.', type: 'info' });
  });
}

// ============================================================
// 3. APPEARANCE SECTION & REAL GLOBAL THEME SYSTEM
// ============================================================
function initAppearanceSection() {
  const currentSavedTheme = getSavedTheme();
  SETTINGS.appearance.theme = currentSavedTheme;

  setRadio('theme', currentSavedTheme);
  setRadio('textSize', SETTINGS.appearance.textSize);
  setRadio('density', SETTINGS.appearance.density);
  setRadio('animations', SETTINGS.appearance.animations);

  wireRadioGroup('theme', val => {
    SETTINGS.appearance.theme = val;
    saveSettings(SETTINGS);
    setTheme(val);
    showToast({ title: 'Theme Updated', message: `Portal theme changed to ${val.toUpperCase()}.`, type: 'info' });
  });

  wireRadioGroup('textSize', val => {
    SETTINGS.appearance.textSize = val;
    saveSettings(SETTINGS);
    applyAppearance(SETTINGS.appearance);
    showToast({ message: `Text size set to ${val}.`, type: 'info' });
  });

  wireRadioGroup('density', val => {
    SETTINGS.appearance.density = val;
    saveSettings(SETTINGS);
    applyAppearance(SETTINGS.appearance);
    showToast({ message: `Interface density set to ${val}.`, type: 'info' });
  });

  wireRadioGroup('animations', val => {
    SETTINGS.appearance.animations = val;
    saveSettings(SETTINGS);
    applyAppearance(SETTINGS.appearance);
    showToast({ message: val === 'reduced' ? 'Animations reduced.' : 'Full animations enabled.', type: 'info' });
  });
}

function applyAppearance(app) {
  const root = document.documentElement;

  // Global Theme through Theme Manager
  const currentTheme = app.theme || getSavedTheme();
  applyTheme(currentTheme);

  // Text size
  const sizeMap = { small: '14px', medium: '16px', large: '18px' };
  root.style.setProperty('--font-size-base', sizeMap[app.textSize] || '16px');
  root.style.fontSize = sizeMap[app.textSize] || '16px';

  // Density
  if (app.density === 'compact') {
    root.classList.add('density-compact');
    root.classList.remove('density-comfortable');
  } else {
    root.classList.add('density-comfortable');
    root.classList.remove('density-compact');
  }

  // Animations
  if (app.animations === 'reduced') {
    root.classList.add('reduce-animations');
  } else {
    root.classList.remove('reduce-animations');
  }
}

function setRadio(name, value) {
  const input = document.querySelector(`input[name="${name}"][value="${value}"]`);
  if (input) input.checked = true;
}

function wireRadioGroup(name, callback) {
  document.querySelectorAll(`input[name="${name}"]`).forEach(input => {
    input.addEventListener('change', () => {
      if (input.checked) callback(input.value);
    });
  });
}

// ============================================================
// 4. MEDINEXUS AI SETTINGS
// ============================================================
function initAISection() {
  const aiSettings = SETTINGS.ai;

  // Toggles
  const toggles = ['enabled', 'safetyNotices', 'saveHistory'];
  toggles.forEach(key => {
    const toggle = document.getElementById(`ai-toggle-${key}`);
    if (toggle) {
      toggle.checked = aiSettings[key];
      toggle.addEventListener('change', () => {
        SETTINGS.ai[key] = toggle.checked;
        saveSettings(SETTINGS);
        showToast({ message: 'AI preference updated.', type: 'info' });
      });
    }
  });

  // Response style
  setRadio('aiResponseStyle', aiSettings.responseStyle);
  wireRadioGroup('aiResponseStyle', val => {
    SETTINGS.ai.responseStyle = val;
    saveSettings(SETTINGS);
    showToast({ message: `AI response style set to ${val}.`, type: 'info' });
  });

  // Language
  setSelect('ai-language', aiSettings.language);
  document.getElementById('ai-language')?.addEventListener('change', (e) => {
    SETTINGS.ai.language = e.target.value;
    saveSettings(SETTINGS);
    showToast({ message: 'AI language preference updated.', type: 'info' });
  });

  // Clear AI history
  document.getElementById('btn-clear-ai-history')?.addEventListener('click', () => openModal('modal-clear-ai-history'));
  wireModalClose('modal-clear-ai-history');
  document.getElementById('btn-confirm-clear-ai-history')?.addEventListener('click', () => {
    Storage.remove('medinexus_ai_history');
    showToast({ title: 'AI History Cleared', message: 'Your Medinexus AI conversation history has been cleared.', type: 'success' });
    closeModal('modal-clear-ai-history');
  });

  // Reset AI preferences
  document.getElementById('btn-reset-ai-prefs')?.addEventListener('click', () => {
    if (!confirm('Reset all Medinexus AI preferences to defaults?')) return;
    SETTINGS.ai = structuredClone(DEFAULT_SETTINGS.ai);
    saveSettings(SETTINGS);
    initAISection();
    showToast({ message: 'AI preferences reset to defaults.', type: 'success' });
  });
}

// ============================================================
// 5. PRIVACY SETTINGS
// ============================================================
function initPrivacySection() {
  const privKeys = Object.keys(DEFAULT_SETTINGS.privacy);
  privKeys.forEach(key => {
    const toggle = document.getElementById(`priv-toggle-${key}`);
    if (toggle) {
      toggle.checked = SETTINGS.privacy[key];
      toggle.addEventListener('change', () => {
        SETTINGS.privacy[key] = toggle.checked;
        saveSettings(SETTINGS);
        showToast({ message: 'Privacy preference updated.', type: 'info' });
      });
    }
  });

  document.getElementById('btn-reset-privacy')?.addEventListener('click', () => {
    if (!confirm('Reset all privacy preferences to defaults?')) return;
    SETTINGS.privacy = structuredClone(DEFAULT_SETTINGS.privacy);
    saveSettings(SETTINGS);
    privKeys.forEach(key => {
      const toggle = document.getElementById(`priv-toggle-${key}`);
      if (toggle) toggle.checked = SETTINGS.privacy[key];
    });
    showToast({ message: 'Privacy preferences reset to defaults.', type: 'success' });
  });
}

// ============================================================
// 6. SECURITY SETTINGS
// ============================================================
function initSecuritySection() {
  // 2FA toggle
  const twoFAToggle = document.getElementById('security-toggle-2fa');
  if (twoFAToggle) {
    twoFAToggle.checked = SETTINGS.security.twoFAEnabled;
    twoFAToggle.addEventListener('change', () => {
      if (twoFAToggle.checked) {
        openModal('modal-2fa-setup');
        twoFAToggle.checked = false; // Will set to true on confirm
      } else {
        if (!confirm('Disable two-factor authentication? This will reduce the security of your account.')) {
          twoFAToggle.checked = true;
          return;
        }
        SETTINGS.security.twoFAEnabled = false;
        saveSettings(SETTINGS);
        showToast({ message: '2FA has been disabled.', type: 'warning' });
      }
    });
  }

  // 2FA setup modal
  wireModalClose('modal-2fa-setup');
  document.getElementById('btn-confirm-2fa')?.addEventListener('click', () => {
    SETTINGS.security.twoFAEnabled = true;
    saveSettings(SETTINGS);
    const toggle = document.getElementById('security-toggle-2fa');
    if (toggle) toggle.checked = true;
    closeModal('modal-2fa-setup');
    showToast({ title: '2FA Enabled', message: 'Two-factor authentication has been enabled for your account.', type: 'success' });
  });

  // Change Password modal
  document.getElementById('btn-change-password')?.addEventListener('click', () => {
    clearPasswordForm();
    openModal('modal-change-password');
  });
  wireModalClose('modal-change-password');
  initPasswordModal();

  // Login Activity modal
  document.getElementById('btn-view-login-activity')?.addEventListener('click', () => openModal('modal-login-activity'));
  wireModalClose('modal-login-activity');

  // Active Sessions modal
  document.getElementById('btn-manage-sessions')?.addEventListener('click', () => openModal('modal-active-sessions'));
  wireModalClose('modal-active-sessions');

  // Sign out all devices
  document.getElementById('btn-sign-out-all')?.addEventListener('click', () => {
    if (!confirm('Sign out of all devices? You will be logged out of this session too.')) return;
    showToast({ title: 'Signed Out', message: 'All sessions have been terminated.', type: 'success' });
    setTimeout(() => { logout(); window.location.href = 'login.html'; }, 1500);
  });
}

function initPasswordModal() {
  const newPwdInput = document.getElementById('new-password');
  const strengthFill = document.getElementById('pwd-strength-fill');
  const strengthLabel = document.getElementById('pwd-strength-label');

  newPwdInput?.addEventListener('input', () => {
    const strength = getPasswordStrength(newPwdInput.value);
    if (strengthFill) {
      strengthFill.style.width = `${strength.percent}%`;
      strengthFill.className = `password-strength-fill ${strength.class}`;
    }
    if (strengthLabel) strengthLabel.textContent = strength.label;
  });

  // Show/hide password buttons
  document.querySelectorAll('.pwd-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const input = document.getElementById(targetId);
      if (!input) return;
      const isText = input.type === 'text';
      input.type = isText ? 'password' : 'text';
      btn.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
      btn.innerHTML = isText
        ? `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`
        : `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
    });
  });

  // Submit password change
  document.getElementById('btn-update-password')?.addEventListener('click', () => {
    const current  = document.getElementById('current-password')?.value || '';
    const newPwd   = document.getElementById('new-password')?.value || '';
    const confirm  = document.getElementById('confirm-password')?.value || '';
    const errEl    = document.getElementById('pwd-error-msg');

    if (!current) { showPwdError('Current password is required.'); return; }
    if (newPwd.length < 8) { showPwdError('New password must be at least 8 characters.'); return; }
    if (newPwd !== confirm) { showPwdError('Passwords do not match.'); return; }
    if (errEl) errEl.style.display = 'none';

    // Demo: simulate success
    closeModal('modal-change-password');
    showToast({ title: 'Password Updated', message: 'Your password has been changed (demo mode — simulation only).', type: 'success' });
  });
}

function clearPasswordForm() {
  ['current-password', 'new-password', 'confirm-password'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.value = ''; el.type = 'password'; }
  });
  const fill = document.getElementById('pwd-strength-fill');
  if (fill) { fill.style.width = '0'; fill.className = 'password-strength-fill'; }
  const label = document.getElementById('pwd-strength-label');
  if (label) label.textContent = '';
  const err = document.getElementById('pwd-error-msg');
  if (err) err.style.display = 'none';
}

function showPwdError(msg) {
  const err = document.getElementById('pwd-error-msg');
  if (err) { err.textContent = msg; err.style.display = 'block'; }
}

function getPasswordStrength(pwd) {
  if (!pwd) return { percent: 0, class: '', label: '' };
  let score = 0;
  if (pwd.length >= 8)  score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;

  if (score <= 1) return { percent: 20, class: 'weak',   label: 'Weak' };
  if (score === 2) return { percent: 40, class: 'fair',   label: 'Fair' };
  if (score === 3) return { percent: 65, class: 'good',   label: 'Good' };
  return               { percent: 100, class: 'strong', label: 'Strong' };
}

// ============================================================
// 7. HEALTH PREFERENCES
// ============================================================
function initHealthPrefsSection() {
  const hp = SETTINGS.healthPrefs;

  setRadio('hpUnits',       hp.units);
  setRadio('hpTemperature', hp.temperature);
  setRadio('hpWeight',      hp.weight);
  setRadio('hpHeight',      hp.height);
  setSelect('hp-language',  hp.language);
  setSelect('hp-timezone',  hp.timezone);

  wireRadioGroup('hpUnits',       val => { SETTINGS.healthPrefs.units = val;       saveSettings(SETTINGS); showToast({ message: `Measurement units set to ${val}.`, type: 'info' }); });
  wireRadioGroup('hpTemperature', val => { SETTINGS.healthPrefs.temperature = val; saveSettings(SETTINGS); showToast({ message: `Temperature unit set to ${val}.`, type: 'info' }); });
  wireRadioGroup('hpWeight',      val => { SETTINGS.healthPrefs.weight = val;      saveSettings(SETTINGS); showToast({ message: `Weight unit set to ${val}.`, type: 'info' }); });
  wireRadioGroup('hpHeight',      val => { SETTINGS.healthPrefs.height = val;      saveSettings(SETTINGS); showToast({ message: `Height unit set to ${val}.`, type: 'info' }); });

  document.getElementById('hp-language')?.addEventListener('change', (e) => {
    SETTINGS.healthPrefs.language = e.target.value;
    saveSettings(SETTINGS);
    showToast({ message: 'Language preference updated.', type: 'info' });
  });

  document.getElementById('hp-timezone')?.addEventListener('change', (e) => {
    SETTINGS.healthPrefs.timezone = e.target.value;
    saveSettings(SETTINGS);
    showToast({ message: 'Timezone preference updated.', type: 'info' });
  });
}

// ============================================================
// 8. ACCESSIBILITY
// ============================================================
function initAccessibilitySection() {
  const accKeys = Object.keys(DEFAULT_SETTINGS.accessibility);
  accKeys.forEach(key => {
    const toggle = document.getElementById(`acc-toggle-${key}`);
    if (toggle) {
      toggle.checked = SETTINGS.accessibility[key];
      toggle.addEventListener('change', () => {
        SETTINGS.accessibility[key] = toggle.checked;
        saveSettings(SETTINGS);
        applyAccessibility(SETTINGS.accessibility);
        showToast({ message: 'Accessibility setting updated.', type: 'info' });
      });
    }
  });
}

function applyAccessibility(acc) {
  const root = document.documentElement;
  root.classList.toggle('larger-text',    acc.largerText);
  root.classList.toggle('high-contrast',  acc.highContrast);
  root.classList.toggle('reduce-animations', acc.reducedMotion);
  if (acc.largerText) root.style.fontSize = '18px';
  else if (SETTINGS.appearance.textSize !== 'large') root.style.fontSize = '';
}

// ============================================================
// 9. DATA & STORAGE
// ============================================================
function initDataSection() {
  // Download My Data
  document.getElementById('btn-download-data')?.addEventListener('click', () => {
    const data = {
      _meta: {
        app: 'Medinexus Patient Portal',
        exportedAt: new Date().toISOString(),
        note: 'This file contains application preferences and local demo state.'
      },
      settings: SETTINGS,
      notifications: Storage.get('medinexus_notifications') || []
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medinexus-my-data-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({ title: 'Download Started', message: 'Your data export file is downloading.', type: 'success' });
  });

  // Clear Demo Data
  document.getElementById('btn-clear-demo-data')?.addEventListener('click', () => openModal('modal-clear-demo-data'));
  wireModalClose('modal-clear-demo-data');
  document.getElementById('btn-confirm-clear-demo-data')?.addEventListener('click', () => {
    Storage.remove('medinexus_notifications');
    Storage.remove('medinexus_ai_history');
    Storage.remove(SETTINGS_KEY);
    SETTINGS = loadSettings();
    closeModal('modal-clear-demo-data');
    showToast({ title: 'Demo Data Cleared', message: 'Application demo data has been cleared. Reloading...', type: 'success' });
    setTimeout(() => window.location.reload(), 1500);
  });

  // Reset Preferences
  document.getElementById('btn-reset-preferences')?.addEventListener('click', () => openModal('modal-reset-preferences'));
  wireModalClose('modal-reset-preferences');
  document.getElementById('btn-confirm-reset-preferences')?.addEventListener('click', () => {
    SETTINGS = structuredClone(DEFAULT_SETTINGS);
    saveSettings(SETTINGS);
    setTheme('dark');
    closeModal('modal-reset-preferences');
    showToast({ title: 'Preferences Reset', message: 'All settings have been restored to defaults.', type: 'success' });
    setTimeout(() => window.location.reload(), 1500);
  });

  // Clear AI Conversations
  document.getElementById('btn-clear-ai-conversations')?.addEventListener('click', () => {
    if (!confirm('Clear all Medinexus AI conversation history?')) return;
    Storage.remove('medinexus_ai_history');
    showToast({ title: 'Cleared', message: 'AI conversation history has been cleared.', type: 'success' });
  });
}

// ============================================================
// 10. CONNECTED SERVICES
// ============================================================
function initConnectedServicesSection() {
  const serviceKeys = ['calendar', 'healthDevice', 'emailNotif'];

  serviceKeys.forEach(key => {
    updateServiceCard(key, SETTINGS.connectedServices[key]);

    document.getElementById(`btn-connect-${key}`)?.addEventListener('click', () => {
      const modal = document.getElementById('modal-connect-service');
      if (modal) {
        modal.dataset.serviceKey = key;
        const nameEl = modal.querySelector('.modal-service-name');
        if (nameEl) nameEl.textContent = getServiceDisplayName(key);
      }
      openModal('modal-connect-service');
    });

    document.getElementById(`btn-disconnect-${key}`)?.addEventListener('click', () => {
      const svcName = getServiceDisplayName(key);
      if (!confirm(`Disconnect ${svcName}? This will remove the simulated connection.`)) return;
      SETTINGS.connectedServices[key] = false;
      saveSettings(SETTINGS);
      updateServiceCard(key, false);
      showToast({ message: `${svcName} disconnected.`, type: 'info' });
    });
  });

  // Connect confirm modal
  wireModalClose('modal-connect-service');
  document.getElementById('btn-confirm-connect')?.addEventListener('click', () => {
    const key = document.getElementById('modal-connect-service')?.dataset.serviceKey;
    if (!key) return;
    SETTINGS.connectedServices[key] = true;
    saveSettings(SETTINGS);
    updateServiceCard(key, true);
    closeModal('modal-connect-service');
    showToast({ title: 'Service Connected', message: `${getServiceDisplayName(key)} connected (demo simulation).`, type: 'success' });
  });
}

function updateServiceCard(key, isConnected) {
  const statusEl    = document.getElementById(`service-status-${key}`);
  const connectBtn  = document.getElementById(`btn-connect-${key}`);
  const disconnectBtn = document.getElementById(`btn-disconnect-${key}`);
  const card        = document.getElementById(`service-card-${key}`);

  if (statusEl) {
    statusEl.className = `settings-service-status ${isConnected ? 'connected' : 'not-connected'}`;
    statusEl.innerHTML = `<span class="settings-service-status-dot"></span>${isConnected ? 'Connected' : 'Not Connected'}`;
  }
  if (connectBtn)     connectBtn.style.display     = isConnected ? 'none' : '';
  if (disconnectBtn)  disconnectBtn.style.display   = isConnected ? '' : 'none';
  if (card)           card.classList.toggle('connected', isConnected);
}

function getServiceDisplayName(key) {
  const names = { calendar: 'Calendar Integration', healthDevice: 'Health Device / Wearable', emailNotif: 'Email Notifications Service' };
  return names[key] || key;
}

// ============================================================
// 11. HELP & SUPPORT
// ============================================================
function initHelpSection() {
  // FAQ Accordion
  document.querySelectorAll('.settings-faq-item').forEach(item => {
    const questionBtn = item.querySelector('.settings-faq-question');
    questionBtn?.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.settings-faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // Contact Support modal
  document.getElementById('btn-contact-support')?.addEventListener('click', () => openModal('modal-contact-support'));
  wireModalClose('modal-contact-support');

  // Populate contact form with account info
  const supportNameEl  = document.getElementById('support-name');
  const supportEmailEl = document.getElementById('support-email');
  if (supportNameEl)  supportNameEl.value  = SETTINGS.account.name;
  if (supportEmailEl) supportEmailEl.value = SETTINGS.account.email;

  document.getElementById('btn-submit-support')?.addEventListener('click', () => {
    const name     = document.getElementById('support-name')?.value?.trim();
    const email    = document.getElementById('support-email')?.value?.trim();
    const category = document.getElementById('support-category')?.value;
    const message  = document.getElementById('support-message')?.value?.trim();
    const errEl    = document.getElementById('support-form-error');

    if (!name || !email || !category || !message) {
      if (errEl) { errEl.textContent = 'Please fill in all required fields.'; errEl.style.display = 'block'; }
      return;
    }

    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
      if (errEl) { errEl.textContent = 'Please enter a valid email address.'; errEl.style.display = 'block'; }
      return;
    }

    if (errEl) errEl.style.display = 'none';
    closeModal('modal-contact-support');
    showToast({ title: 'Support Request Submitted', message: 'Thank you! We\'ll respond within 24–48 hours (demo mode).', type: 'success', duration: 5000 });
  });

  // Report a problem
  document.getElementById('btn-report-problem')?.addEventListener('click', () => {
    const categoryEl = document.getElementById('support-category');
    if (categoryEl) categoryEl.value = 'bug';
    openModal('modal-contact-support');
  });

  // Help Center
  document.getElementById('btn-help-center')?.addEventListener('click', () => {
    document.getElementById('section-help')?.scrollIntoView({ behavior: 'smooth' });
  });
}

// ============================================================
// 12. ABOUT SECTION
// ============================================================
function initAboutSection() {
  document.getElementById('btn-terms')?.addEventListener('click', () => openModal('modal-terms'));
  wireModalClose('modal-terms');

  document.getElementById('btn-privacy-policy')?.addEventListener('click', () => openModal('modal-privacy-policy'));
  wireModalClose('modal-privacy-policy');

  document.getElementById('btn-open-source')?.addEventListener('click', () => openModal('modal-open-source'));
  wireModalClose('modal-open-source');
}

// ============================================================
// 13. DANGER ZONE / ACCOUNT ACTIONS
// ============================================================
function initDangerZone() {
  document.getElementById('btn-danger-sign-out')?.addEventListener('click', () => {
    if (!confirm('Are you sure you want to sign out?')) return;
    logout();
    window.location.href = 'login.html';
  });

  document.getElementById('btn-danger-sign-out-all')?.addEventListener('click', () => {
    if (!confirm('Sign out of all devices? You will also be signed out of this session.')) return;
    showToast({ message: 'All sessions terminated. Signing out...', type: 'warning' });
    setTimeout(() => { logout(); window.location.href = 'login.html'; }, 1500);
  });

  document.getElementById('btn-delete-account')?.addEventListener('click', () => openModal('modal-delete-account'));
  wireModalClose('modal-delete-account');
  document.getElementById('btn-confirm-delete-account')?.addEventListener('click', () => {
    localStorage.clear();
    closeModal('modal-delete-account');
    showToast({ title: 'Demo Data Deleted', message: 'All local demo data has been cleared. Redirecting...', type: 'danger', duration: 2500 });
    setTimeout(() => window.location.href = 'login.html', 2000);
  });
}
