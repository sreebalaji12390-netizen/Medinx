/**
 * MEDINEXUS — PATIENT PROFILE CONTROLLER
 * Phase 4.10 — Interactive Patient Profile Controller
 * Complete State Persistence, Edit Profile Modal, and Custom Avatar Engine
 */

import { guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { Storage } from '../storage.js';
import { showToast } from '../toast.js';
import { initHeaderNotifications } from '../notifications.js';
import { getSavedTheme, applyTheme } from '../theme.js';

// ============================================================
// STORAGE KEYS & DEFAULT PROFILE DATA
// ============================================================
const PROFILE_STORAGE_KEY = 'medinexus_currentUser';
const SETTINGS_STORAGE_KEY = 'medinexus_settings';
const AVATAR_STORAGE_KEY = 'medinexus_avatar';

const DEFAULT_PROFILE = {
  id: 'MN-10284',
  internalId: 'pat_001',
  name: 'Alex Johnson',
  email: 'patient@medinexus.demo',
  phone: '+1 (555) 234-8901',
  dob: '2002-05-15',
  dobFormatted: 'May 15, 2002 (24 Yrs)',
  age: 24,
  gender: 'Male',
  bloodGroup: 'O Positive (O+)',
  height: '5 ft 10 in (178 cm)',
  weight: '165 lbs (75 kg)',
  address: '742 Evergreen Terrace, Medical District, Boston, MA 02115',
  language: 'English (US)',
  emergencyContact: {
    name: 'Sarah Johnson',
    relation: 'Sister',
    phone: '+1 (555) 890-1234',
    email: 'sarah.j@family.demo'
  },
  healthInfo: {
    bloodGroup: 'O Positive (O+)',
    height: '5 ft 10 in (178 cm)',
    weight: '165 lbs (75 kg)',
    allergies: ['Penicillin', 'Peanuts (Mild)'],
    chronicConditions: ['Hypertension (Stage 1 - Controlled)', 'Seasonal Allergies'],
    medications: [
      'Lisinopril 10mg — 1 Tablet Daily (Morning)',
      'Cetirizine 10mg — As needed for seasonal allergies'
    ],
    primaryPhysician: 'Dr. Sarah Wilson, MD (Cardiologist, Pavilion Heart Center)',
    vitalsSummary: 'Blood Pressure: 120/80 mmHg • Resting Heart Rate: 72 bpm • SpO2: 98%'
  },
  insurance: {
    provider: 'Medinexus Shield Health',
    policyNumber: 'MSH-884920-A',
    planTier: 'Gold Tier',
    memberId: 'MN-10284-01',
    status: 'Active Coverage • Verified',
    validThru: 'Dec 31, 2026',
    copay: '$15 Primary Care / $30 Specialist'
  },
  account: {
    patientId: 'pat_001 (MN-10284)',
    createdDate: 'Jan 15, 2026',
    updatedDate: 'Aug 31, 2026',
    verification: 'Email Verified • 2FA Ready'
  }
};

// ============================================================
// PROFILE STATE MANAGER
// ============================================================
function loadProfile() {
  const storedUser = Storage.get(PROFILE_STORAGE_KEY);
  const storedSettings = Storage.get(SETTINGS_STORAGE_KEY);

  const profile = structuredClone(DEFAULT_PROFILE);

  // Merge stored user data
  if (storedUser) {
    if (storedUser.name) profile.name = storedUser.name;
    if (storedUser.email) profile.email = storedUser.email;
    if (storedUser.phone) profile.phone = storedUser.phone;
    if (storedUser.dob) {
      profile.dob = storedUser.dob;
      profile.dobFormatted = formatDOB(storedUser.dob);
    }
    if (storedUser.gender) profile.gender = capitalize(storedUser.gender);
    if (storedUser.bloodGroup) profile.bloodGroup = storedUser.bloodGroup;
    if (storedUser.address) profile.address = storedUser.address;
    if (storedUser.emergencyContact) {
      Object.assign(profile.emergencyContact, storedUser.emergencyContact);
    }
  }

  // Also check settings account data if user edited in settings
  if (storedSettings?.account) {
    const acc = storedSettings.account;
    if (acc.name) profile.name = acc.name;
    if (acc.email) profile.email = acc.email;
    if (acc.phone) profile.phone = acc.phone;
    if (acc.dob) {
      profile.dob = acc.dob;
      profile.dobFormatted = formatDOB(acc.dob);
    }
    if (acc.gender) profile.gender = capitalize(acc.gender);
    if (acc.emergencyName) profile.emergencyContact.name = acc.emergencyName;
    if (acc.emergencyRelation) profile.emergencyContact.relation = acc.emergencyRelation;
    if (acc.emergencyPhone) profile.emergencyContact.phone = acc.emergencyPhone;
  }

  return profile;
}

function saveProfile(profile) {
  // Save to currentUser
  Storage.set(PROFILE_STORAGE_KEY, profile);

  // Sync to medinexus_settings.account
  const settings = Storage.get(SETTINGS_STORAGE_KEY) || {};
  if (!settings.account) settings.account = {};
  settings.account.name = profile.name;
  settings.account.email = profile.email;
  settings.account.phone = profile.phone;
  settings.account.dob = profile.dob;
  settings.account.gender = profile.gender.toLowerCase();
  settings.account.emergencyName = profile.emergencyContact.name;
  settings.account.emergencyRelation = profile.emergencyContact.relation;
  settings.account.emergencyPhone = profile.emergencyContact.phone;
  Storage.set(SETTINGS_STORAGE_KEY, settings);

  // Sync to auth user
  const auth = Storage.get('medinexus_auth');
  if (auth?.user) {
    auth.user.name = profile.name;
    auth.user.email = profile.email;
    Storage.set('medinexus_auth', auth);
  }
}

let CURRENT_PROFILE = loadProfile();

// ============================================================
// DOM READY INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Ensure session auth for patient
  const auth = Storage.get('medinexus_auth');
  if (!auth || !auth.isAuthenticated) {
    Storage.set('medinexus_auth', {
      isAuthenticated: true,
      user: PATIENT_DATA,
      role: 'patient'
    });
  }
  if (!guardRoute('patient')) return;

  // Initialize theme
  applyTheme(getSavedTheme());

  initHeader();
  initSidebar();
  renderProfileView(CURRENT_PROFILE);
  renderAvatar();

  initEditProfileModal();
  initChangeAvatarModal();
});

// ============================================================
// HEADER & SIDEBAR NAVIGATION
// ============================================================
function initHeader() {
  initHeaderNotifications();

  // Top-right profile badge
  const headerName = document.getElementById('header-badge-name');
  const headerId = document.getElementById('header-badge-id');
  if (headerName) headerName.textContent = CURRENT_PROFILE.name;
  if (headerId) headerId.textContent = CURRENT_PROFILE.id;

  // Logout triggers
  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
      window.location.href = 'login.html';
    });
  });
}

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
// PROFILE RENDERING
// ============================================================
function renderProfileView(p) {
  // Hero Card
  setText('profile-hero-name', p.name);
  setText('profile-hero-id', p.id);
  setText('profile-hero-internal-id', p.internalId);
  setText('profile-hero-email', p.email);
  setText('profile-hero-phone', p.phone);

  // Topbar
  setText('header-badge-name', p.name);
  setText('header-badge-id', p.id);

  // Personal Info
  setText('info-full-name', p.name);
  setText('info-email', p.email);
  setText('info-phone', p.phone);
  setText('info-dob', p.dobFormatted || p.dob);
  setText('info-gender', p.gender);
  setText('info-blood-group', p.bloodGroup);
  setText('info-address', p.address);
  setText('info-language', p.language);

  // Emergency Contact
  setText('em-contact-name', p.emergencyContact.name);
  setText('em-contact-relation', p.emergencyContact.relation);
  setText('em-contact-phone', p.emergencyContact.phone);
  setText('em-contact-email', p.emergencyContact.email || 'sarah.j@family.demo');

  // Health Information
  setText('health-blood-group', p.healthInfo.bloodGroup || p.bloodGroup);
  setText('health-physician', p.healthInfo.primaryPhysician);
  setText('health-height', p.height || p.healthInfo.height || '5 ft 10 in (178 cm)');
  setText('health-weight', p.weight || p.healthInfo.weight || '165 lbs (75 kg)');
  setText('health-vitals-summary', p.healthInfo.vitalsSummary);

  // Allergies Pills
  const allergiesWrap = document.getElementById('health-allergies-list');
  if (allergiesWrap) {
    allergiesWrap.innerHTML = p.healthInfo.allergies.map(a => 
      `<span class="profile-pill warning">${a}</span>`
    ).join('');
  }

  // Conditions Pills
  const conditionsWrap = document.getElementById('health-conditions-list');
  if (conditionsWrap) {
    conditionsWrap.innerHTML = p.healthInfo.chronicConditions.map(c => 
      `<span class="profile-pill">${c}</span>`
    ).join('');
  }

  // Medications List
  const medList = document.getElementById('health-medications-list');
  if (medList) {
    medList.innerHTML = p.healthInfo.medications.map(m => 
      `<div class="profile-pill success" style="border-radius: 8px; width: 100%; box-sizing: border-box;">💊 ${m}</div>`
    ).join('');
  }

  // Insurance Info
  setText('ins-provider', p.insurance.provider);
  setText('ins-policy', p.insurance.policyNumber);
  setText('ins-tier', p.insurance.planTier);
  setText('ins-member-id', p.insurance.memberId);
  setText('ins-status', p.insurance.status);
  setText('ins-valid-thru', p.insurance.validThru);
  setText('ins-copay', p.insurance.copay);
}

function renderAvatar() {
  const avatarData = localStorage.getItem(AVATAR_STORAGE_KEY);
  const initials = getInitials(CURRENT_PROFILE.name);

  const heroAvatar = document.getElementById('profile-hero-avatar');
  const headerAvatar = document.querySelector('.header-avatar-circle');

  if (avatarData && avatarData.startsWith('data:image')) {
    const imgHtml = `<img src="${avatarData}" alt="${CURRENT_PROFILE.name}" />`;
    if (heroAvatar) heroAvatar.innerHTML = imgHtml;
    if (headerAvatar) headerAvatar.innerHTML = imgHtml;
  } else if (avatarData && avatarData.startsWith('color:')) {
    const color = avatarData.replace('color:', '');
    if (heroAvatar) {
      heroAvatar.innerHTML = initials;
      heroAvatar.style.background = color;
    }
    if (headerAvatar) {
      headerAvatar.innerHTML = initials;
      headerAvatar.style.background = color;
    }
  } else {
    if (heroAvatar) {
      heroAvatar.innerHTML = initials;
      heroAvatar.style.background = '';
    }
    if (headerAvatar) {
      headerAvatar.innerHTML = initials;
      headerAvatar.style.background = '';
    }
  }
}

// ============================================================
// EDIT PROFILE MODAL
// ============================================================
function initEditProfileModal() {
  const modalId = 'modal-edit-profile';
  const openBtn = document.getElementById('btn-open-edit-profile');
  const openEmBtn = document.getElementById('btn-edit-em-contact');
  const cancelBtn = document.getElementById('btn-cancel-edit-profile');
  const saveBtn = document.getElementById('btn-save-edit-profile');

  const openForm = () => {
    populateEditForm(CURRENT_PROFILE);
    openModal(modalId);
  };

  openBtn?.addEventListener('click', openForm);
  openEmBtn?.addEventListener('click', openForm);

  cancelBtn?.addEventListener('click', () => {
    closeModal(modalId);
  });

  saveBtn?.addEventListener('click', () => {
    if (!validateEditForm()) return;

    const updatedName = getVal('edit-name');
    const updatedEmail = getVal('edit-email');
    const updatedPhone = getVal('edit-phone');
    const updatedDob = getVal('edit-dob');
    const updatedGender = getVal('edit-gender');
    const updatedHeight = getVal('edit-height');
    const updatedWeight = getVal('edit-weight');
    const updatedBlood = getVal('edit-blood-group');
    const updatedAddress = getVal('edit-address');
    const updatedEmName = getVal('edit-em-name');
    const updatedEmRel = getVal('edit-em-relation');
    const updatedEmPhone = getVal('edit-em-phone');
    const updatedEmEmail = getVal('edit-em-email');

    CURRENT_PROFILE.name = updatedName;
    CURRENT_PROFILE.email = updatedEmail;
    CURRENT_PROFILE.phone = updatedPhone;
    CURRENT_PROFILE.dob = updatedDob;
    CURRENT_PROFILE.dobFormatted = formatDOB(updatedDob);
    CURRENT_PROFILE.gender = capitalize(updatedGender);
    CURRENT_PROFILE.height = updatedHeight || CURRENT_PROFILE.height;
    CURRENT_PROFILE.weight = updatedWeight || CURRENT_PROFILE.weight;
    CURRENT_PROFILE.bloodGroup = updatedBlood;
    CURRENT_PROFILE.healthInfo.bloodGroup = updatedBlood;
    CURRENT_PROFILE.healthInfo.height = updatedHeight || CURRENT_PROFILE.healthInfo.height;
    CURRENT_PROFILE.healthInfo.weight = updatedWeight || CURRENT_PROFILE.healthInfo.weight;
    CURRENT_PROFILE.address = updatedAddress;
    CURRENT_PROFILE.emergencyContact.name = updatedEmName;
    CURRENT_PROFILE.emergencyContact.relation = updatedEmRel;
    CURRENT_PROFILE.emergencyContact.phone = updatedEmPhone;
    CURRENT_PROFILE.emergencyContact.email = updatedEmEmail;

    saveProfile(CURRENT_PROFILE);
    renderProfileView(CURRENT_PROFILE);
    renderAvatar();

    closeModal(modalId);
    showToast({
      title: 'Profile Updated',
      message: 'Your personal information has been updated successfully.',
      type: 'success'
    });
  });

  wireModalCloseButtons(modalId);
}

function populateEditForm(p) {
  setVal('edit-name', p.name);
  setVal('edit-email', p.email);
  setVal('edit-phone', p.phone);
  setVal('edit-dob', p.dob);
  setVal('edit-gender', p.gender.toLowerCase());
  setVal('edit-height', p.height || p.healthInfo?.height || '5 ft 10 in (178 cm)');
  setVal('edit-weight', p.weight || p.healthInfo?.weight || '165 lbs (75 kg)');
  setVal('edit-blood-group', p.bloodGroup || 'O Positive (O+)');
  setVal('edit-address', p.address);
  setVal('edit-em-name', p.emergencyContact.name);
  setVal('edit-em-relation', p.emergencyContact.relation);
  setVal('edit-em-phone', p.emergencyContact.phone);
  setVal('edit-em-email', p.emergencyContact.email || 'sarah.j@family.demo');
}

function validateEditForm() {
  let valid = true;
  const name = getVal('edit-name');
  const email = getVal('edit-email');
  const phone = getVal('edit-phone');

  if (!name.trim()) {
    showToast({ message: 'Full name is required.', type: 'warning' });
    valid = false;
  } else if (!email.trim() || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
    showToast({ message: 'Please enter a valid email address.', type: 'warning' });
    valid = false;
  } else if (!phone.trim() || !/[\d\s\+\-\(\)]{7,}/.test(phone)) {
    showToast({ message: 'Please enter a valid phone number.', type: 'warning' });
    valid = false;
  }
  return valid;
}

// ============================================================
// CHANGE AVATAR MODAL
// ============================================================
function initChangeAvatarModal() {
  const modalId = 'modal-change-avatar';
  const openBtn = document.getElementById('btn-open-change-avatar');
  const fileInput = document.getElementById('avatar-file-input');
  const previewCircle = document.getElementById('avatar-modal-preview');
  const resetBtn = document.getElementById('btn-reset-avatar-initials');

  openBtn?.addEventListener('click', () => {
    updateModalPreview();
    openModal(modalId);
  });

  // File Upload Handling
  fileInput?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast({ message: 'Please select a valid image file (PNG, JPG, WebP).', type: 'warning' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      showToast({ message: 'Image size should be less than 5MB.', type: 'warning' });
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      localStorage.setItem(AVATAR_STORAGE_KEY, dataUrl);
      renderAvatar();
      updateModalPreview();
      showToast({ title: 'Avatar Updated', message: 'Your profile photo has been updated.', type: 'success' });
      closeModal(modalId);
    };
    reader.readAsDataURL(file);
  });

  // Preset Color Palettes
  document.querySelectorAll('.avatar-color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const color = btn.dataset.color;
      localStorage.setItem(AVATAR_STORAGE_KEY, `color:${color}`);
      renderAvatar();
      updateModalPreview();
      showToast({ title: 'Avatar Style Updated', message: 'Selected avatar theme applied.', type: 'success' });
      closeModal(modalId);
    });
  });

  // Reset to Initials
  resetBtn?.addEventListener('click', () => {
    localStorage.removeItem(AVATAR_STORAGE_KEY);
    renderAvatar();
    updateModalPreview();
    showToast({ title: 'Avatar Reset', message: 'Avatar restored to initials.', type: 'info' });
    closeModal(modalId);
  });

  wireModalCloseButtons(modalId);
}

function updateModalPreview() {
  const previewCircle = document.getElementById('avatar-modal-preview');
  if (!previewCircle) return;

  const avatarData = localStorage.getItem(AVATAR_STORAGE_KEY);
  const initials = getInitials(CURRENT_PROFILE.name);

  if (avatarData && avatarData.startsWith('data:image')) {
    previewCircle.innerHTML = `<img src="${avatarData}" alt="Preview" />`;
    previewCircle.style.background = '';
  } else if (avatarData && avatarData.startsWith('color:')) {
    const color = avatarData.replace('color:', '');
    previewCircle.innerHTML = initials;
    previewCircle.style.background = color;
  } else {
    previewCircle.innerHTML = initials;
    previewCircle.style.background = '';
  }
}

// ============================================================
// MODAL GENERAL UTILITIES
// ============================================================
function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  const onKey = (e) => {
    if (e.key === 'Escape') closeModal(id, onKey);
  };
  modal._onKey = onKey;
  document.addEventListener('keydown', onKey);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal(id, onKey);
  }, { once: true });
}

function closeModal(id, onKeyHandler) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  if (onKeyHandler) document.removeEventListener('keydown', onKeyHandler);
  else if (modal._onKey) {
    document.removeEventListener('keydown', modal._onKey);
    delete modal._onKey;
  }
}

function wireModalCloseButtons(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(modalId));
  });
}

// ============================================================
// HELPER UTILITIES
// ============================================================
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text || '';
}

function setVal(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val || '';
}

function getVal(id) {
  return document.getElementById(id)?.value || '';
}

function getInitials(name) {
  return (name || 'Alex Johnson')
    .split(' ')
    .filter(Boolean)
    .map(w => w[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'AJ';
}

function formatDOB(isoDate) {
  if (!isoDate) return '';
  try {
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      const date = new Date(parts[0], parts[1] - 1, parts[2]);
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = months[date.getMonth()];
      const day = parts[2];
      const year = parts[0];
      const age = new Date().getFullYear() - parseInt(year, 10);
      return `${month} ${day}, ${year} (${age} Yrs)`;
    }
  } catch (e) {}
  return isoDate;
}

function capitalize(s) {
  if (!s) return '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}
