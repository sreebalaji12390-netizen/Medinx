/**
 * MEDINEXUS — PRESCRIPTIONS & LAB REPORTS CONTROLLER
 * Phase 4.6 — Patient Care Records Module
 *
 * All data is clearly labelled DEMO / SAMPLE DATA.
 * No real patient records are represented here.
 */

import { authenticate, getStoredAuth, guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { downloadLabReport, downloadPrescription } from '../download.js';
import { initHeaderNotifications } from '../notifications.js';

// ============================================================
// DEMO — PRESCRIPTION DATA
// ============================================================
const PRESCRIPTIONS_DATA = [
  {
    id: 'rx_001',
    medicineName: 'Atorvastatin',
    medicineStrength: '20 mg',
    medicineType: 'Statin — Cholesterol Reducer',
    iconColor: 'purple',
    iconInitials: 'At',
    dosage: '1 tablet (20 mg)',
    frequency: 'Once daily at bedtime',
    route: 'Oral',
    doctor: 'Dr. Sarah Wilson',
    doctorRole: 'Cardiologist',
    prescribedDate: 'Aug 15, 2026',
    startDate: 'Aug 16, 2026',
    endDate: 'Feb 16, 2027',
    refillsRemaining: 3,
    refillNote: '3 refills remaining — next refill eligible Sep 15, 2026',
    status: 'active',
    statusLabel: 'Active',
    instructions: 'Take 1 tablet at bedtime with or without food. Avoid large quantities of grapefruit or grapefruit juice. Monitor for any unusual muscle pain or weakness and consult your doctor immediately if this occurs.',
    duration: '6 months',
    sideEffects: 'Muscle aches, nausea, diarrhea (rare)',
    category: 'Cardiovascular',
  },
  {
    id: 'rx_002',
    medicineName: 'Amoxicillin',
    medicineStrength: '500 mg',
    medicineType: 'Antibiotic — Penicillin Group',
    iconColor: 'cyan',
    iconInitials: 'Am',
    dosage: '1 capsule (500 mg)',
    frequency: 'Three times daily (every 8 hours)',
    route: 'Oral',
    doctor: 'Dr. Priya Sharma',
    doctorRole: 'General Physician',
    prescribedDate: 'Aug 26, 2026',
    startDate: 'Aug 26, 2026',
    endDate: 'Sep 05, 2026',
    refillsRemaining: 0,
    refillNote: 'Course complete — no refills needed',
    status: 'completed',
    statusLabel: 'Completed',
    instructions: 'Complete the full course of antibiotics even if you feel better. Take at regular intervals. May be taken with or without food, though food reduces stomach upset. Store at room temperature.',
    duration: '10 days (completed)',
    sideEffects: 'Stomach upset, diarrhea, allergic reaction (rare)',
    category: 'Infection Control',
  },
  {
    id: 'rx_003',
    medicineName: 'Metformin',
    medicineStrength: '500 mg',
    medicineType: 'Biguanide — Blood Glucose Regulator',
    iconColor: 'green',
    iconInitials: 'Me',
    dosage: '1 tablet (500 mg)',
    frequency: 'Twice daily with meals',
    route: 'Oral',
    doctor: 'Dr. Rajesh Patel',
    doctorRole: 'Endocrinologist',
    prescribedDate: 'Jul 10, 2026',
    startDate: 'Jul 12, 2026',
    endDate: 'Jan 12, 2027',
    refillsRemaining: 1,
    refillNote: '1 refill remaining — refill soon',
    status: 'refill',
    statusLabel: 'Refill Soon',
    instructions: 'Take with meals to reduce stomach side effects. Do not crush or chew extended-release tablets. Monitor blood glucose levels as directed. Contact physician if blood glucose goes below 70 mg/dL.',
    duration: '6 months',
    sideEffects: 'Nausea, diarrhea, stomach upset (usually improves after a few weeks)',
    category: 'Endocrine',
  },
  {
    id: 'rx_004',
    medicineName: 'Vitamin D3',
    medicineStrength: '1000 IU',
    medicineType: 'Supplement — Bone & Immune Health',
    iconColor: 'amber',
    iconInitials: 'Vd',
    dosage: '1 capsule (1000 IU)',
    frequency: 'Once daily with largest meal',
    route: 'Oral',
    doctor: 'Dr. Priya Sharma',
    doctorRole: 'General Physician',
    prescribedDate: 'Jun 20, 2026',
    startDate: 'Jun 22, 2026',
    endDate: 'Dec 22, 2026',
    refillsRemaining: 2,
    refillNote: '2 refills remaining',
    status: 'active',
    statusLabel: 'Active',
    instructions: 'Take with the largest meal of the day for best absorption. Vitamin D is fat-soluble and absorbs better with dietary fats. Regular monitoring of serum 25-OH Vitamin D levels recommended every 6 months.',
    duration: '6 months',
    sideEffects: 'Generally well tolerated at recommended doses',
    category: 'Supplement',
  },
];

// ============================================================
// DEMO — LAB REPORTS DATA
// ============================================================
const LAB_REPORTS_DATA = [
  {
    id: 'lab_001',
    testName: 'Complete Blood Count (CBC)',
    testType: 'Hematology',
    reportDate: 'Aug 26, 2026',
    reportRelative: '5 days ago',
    laboratory: 'Medinexus Central Diagnostic Lab',
    orderedBy: 'Dr. Sarah Wilson',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'All hematological parameters within normal limits. WBC, RBC, hemoglobin, hematocrit, and platelets are all within reference range.',
    parameters: [
      { name: 'Hemoglobin', value: '15.2 g/dL',    reference: '13.5–17.5 g/dL', flag: 'normal' },
      { name: 'WBC Count',  value: '6.8 ×10³/µL',  reference: '4.5–11.0 ×10³/µL', flag: 'normal' },
      { name: 'Platelets',  value: '245 ×10³/µL',  reference: '150–450 ×10³/µL', flag: 'normal' },
      { name: 'RBC Count',  value: '5.1 ×10⁶/µL',  reference: '4.3–5.9 ×10⁶/µL', flag: 'normal' },
      { name: 'Hematocrit', value: '44.8%',          reference: '41–53%', flag: 'normal' },
      { name: 'MCV',        value: '87.8 fL',        reference: '80–100 fL', flag: 'normal' },
    ],
  },
  {
    id: 'lab_002',
    testName: 'Lipid Profile',
    testType: 'Biochemistry',
    reportDate: 'Aug 10, 2026',
    reportRelative: '21 days ago',
    laboratory: 'Medinexus Heart Care Diagnostics',
    orderedBy: 'Dr. Sarah Wilson',
    resultStatus: 'review',
    resultLabel: 'Review Recommended',
    summary: 'LDL cholesterol is mildly elevated above optimal range. Total cholesterol borderline. Triglycerides within normal limits. Physician follow-up recommended.',
    parameters: [
      { name: 'Total Cholesterol', value: '215 mg/dL', reference: '< 200 mg/dL', flag: 'flagged' },
      { name: 'LDL Cholesterol',   value: '138 mg/dL', reference: '< 100 mg/dL', flag: 'flagged' },
      { name: 'HDL Cholesterol',   value: '52 mg/dL',  reference: '> 40 mg/dL',  flag: 'normal' },
      { name: 'Triglycerides',     value: '128 mg/dL', reference: '< 150 mg/dL', flag: 'normal' },
      { name: 'VLDL',              value: '26 mg/dL',  reference: '< 30 mg/dL',  flag: 'normal' },
    ],
  },
  {
    id: 'lab_003',
    testName: 'Blood Glucose (Fasting)',
    testType: 'Biochemistry',
    reportDate: 'Jul 28, 2026',
    reportRelative: '34 days ago',
    laboratory: 'Medinexus Metabolic Lab',
    orderedBy: 'Dr. Rajesh Patel',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'Fasting blood glucose within normal range. HbA1c within target. Diabetes management strategy is effective. Continue current medication and lifestyle measures.',
    parameters: [
      { name: 'Fasting Glucose', value: '95 mg/dL',  reference: '70–100 mg/dL', flag: 'normal' },
      { name: 'HbA1c',           value: '5.9%',       reference: '< 5.7% (normal)', flag: 'normal' },
      { name: 'Insulin (Fasting)', value: '8.2 µU/mL', reference: '2–25 µU/mL',  flag: 'normal' },
    ],
  },
  {
    id: 'lab_004',
    testName: 'Thyroid Function Test (TFT)',
    testType: 'Endocrinology',
    reportDate: 'Jun 15, 2026',
    reportRelative: '77 days ago',
    laboratory: 'Medinexus Hormone Diagnostics',
    orderedBy: 'Dr. Priya Sharma',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'TSH, T3, and T4 levels are all within the normal euthyroid range. Thyroid function appears stable. No abnormality detected.',
    parameters: [
      { name: 'TSH',   value: '2.4 mIU/L',  reference: '0.4–4.0 mIU/L',  flag: 'normal' },
      { name: 'Free T4', value: '1.2 ng/dL', reference: '0.9–1.7 ng/dL',  flag: 'normal' },
      { name: 'Free T3', value: '3.1 pg/mL', reference: '2.3–4.2 pg/mL',  flag: 'normal' },
    ],
  },
  {
    id: 'lab_005',
    testName: 'Liver Function Test (LFT)',
    testType: 'Biochemistry',
    reportDate: 'May 20, 2026',
    reportRelative: '103 days ago',
    laboratory: 'Medinexus Central Diagnostic Lab',
    orderedBy: 'Dr. Rajesh Patel',
    resultStatus: 'pending',
    resultLabel: 'Pending Review',
    summary: 'Report generated. Awaiting physician review and sign-off. ALT mildly elevated — possible statin-related transaminase elevation. Physician follow-up scheduled.',
    parameters: [
      { name: 'ALT (SGPT)',  value: '48 U/L',  reference: '7–40 U/L',    flag: 'flagged' },
      { name: 'AST (SGOT)',  value: '38 U/L',  reference: '10–40 U/L',   flag: 'normal' },
      { name: 'Total Bilirubin', value: '0.9 mg/dL', reference: '0.2–1.2 mg/dL', flag: 'normal' },
      { name: 'Albumin',    value: '4.1 g/dL', reference: '3.4–5.4 g/dL', flag: 'normal' },
      { name: 'ALP',        value: '72 U/L',   reference: '44–147 U/L',  flag: 'normal' },
    ],
  },
];

// ============================================================
// STATE
// ============================================================
let rxSearch    = '';
let rxStatus    = 'all';
let rxDoctor    = 'all';
let rxSort      = 'newest';

let labSearch   = '';
let labType     = 'all';
let labSort     = 'newest';

// ============================================================
// DOM READY
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Demo resilience: auto-authenticate if no session
  const auth = getStoredAuth();
  if (!auth || !auth.isAuthenticated) {
    authenticate('patient@medinexus.demo', 'patient123', 'patient');
  }
  if (!guardRoute('patient')) return;

  initHeaderProfile();
  initSidebar();
  initSummaryStrip();
  initPrescriptionControls();
  initLabControls();
  renderPrescriptions();
  renderLabReports();
  initPrescriptionModal();
  initLabModal();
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
    btn.addEventListener('click', () => {
      logout();
      window.location.href = 'login.html';
    });
  });

  initHeaderNotifications();
}

// ============================================================
// SIDEBAR MOBILE DRAWER
// ============================================================
function initSidebar() {
  const hamburgerBtn = document.getElementById('btn-hamburger-menu');
  const sidebar      = document.getElementById('app-sidebar');
  const backdrop     = document.getElementById('sidebar-backdrop');
  const closeBtn     = document.getElementById('btn-sidebar-close');

  const open  = () => { sidebar?.classList.add('mobile-open'); backdrop?.classList.add('visible'); document.body.style.overflow = 'hidden'; };
  const close = () => { sidebar?.classList.remove('mobile-open'); backdrop?.classList.remove('visible'); document.body.style.overflow = ''; };

  hamburgerBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', close);
}

// ============================================================
// SUMMARY STRIP
// ============================================================
function initSummaryStrip() {
  const activePrescriptions = PRESCRIPTIONS_DATA.filter(r => r.status === 'active' || r.status === 'refill').length;
  const labCount = LAB_REPORTS_DATA.length;

  const el1 = document.getElementById('rx-stat-active');
  const el2 = document.getElementById('rx-stat-lab');
  const el3 = document.getElementById('rx-stat-docs');

  if (el1) el1.textContent = activePrescriptions;
  if (el2) el2.textContent = labCount;
  if (el3) el3.textContent = '2';
}

// ============================================================
// PRESCRIPTION CONTROLS
// ============================================================
function initPrescriptionControls() {
  const searchInput = document.getElementById('rx-search-input');
  const searchClear = document.getElementById('rx-search-clear');
  const statusSel   = document.getElementById('rx-status-filter');
  const doctorSel   = document.getElementById('rx-doctor-filter');
  const sortSel     = document.getElementById('rx-sort-select');
  const resetBtn    = document.getElementById('rx-reset-btn');

  searchInput?.addEventListener('input', e => {
    rxSearch = e.target.value.trim().toLowerCase();
    searchClear?.classList.toggle('visible', rxSearch.length > 0);
    renderPrescriptions();
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    rxSearch = '';
    searchClear.classList.remove('visible');
    renderPrescriptions();
  });

  statusSel?.addEventListener('change', e => { rxStatus = e.target.value; renderPrescriptions(); });
  doctorSel?.addEventListener('change', e => { rxDoctor = e.target.value; renderPrescriptions(); });
  sortSel?.addEventListener('change', e => { rxSort = e.target.value; renderPrescriptions(); });

  resetBtn?.addEventListener('click', () => {
    rxSearch = ''; rxStatus = 'all'; rxDoctor = 'all'; rxSort = 'newest';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    if (statusSel) statusSel.value = 'all';
    if (doctorSel) doctorSel.value = 'all';
    if (sortSel) sortSel.value = 'newest';
    renderPrescriptions();
  });
}

// ============================================================
// RENDER PRESCRIPTIONS
// ============================================================
function renderPrescriptions() {
  const container = document.getElementById('rx-cards-container');
  const emptyState = document.getElementById('rx-empty-state');
  const countBadge = document.getElementById('rx-count-badge');
  if (!container) return;

  let items = PRESCRIPTIONS_DATA.filter(rx => {
    if (rxStatus !== 'all' && rx.status !== rxStatus) return false;
    if (rxDoctor !== 'all' && !rx.doctor.toLowerCase().includes(rxDoctor)) return false;
    if (rxSearch) {
      const q = rxSearch;
      if (!rx.medicineName.toLowerCase().includes(q) &&
          !rx.medicineType.toLowerCase().includes(q) &&
          !rx.doctor.toLowerCase().includes(q) &&
          !rx.category.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  // Sort
  items = [...items].sort((a, b) => {
    const da = new Date(a.prescribedDate), db = new Date(b.prescribedDate);
    return rxSort === 'oldest' ? da - db : db - da;
  });

  if (countBadge) countBadge.textContent = items.length;

  if (items.length === 0) {
    container.innerHTML = '';
    emptyState?.classList.add('visible');
    return;
  }
  emptyState?.classList.remove('visible');

  container.innerHTML = items.map(rx => `
    <div class="rx-card status-${rx.status}" data-id="${rx.id}">
      <div class="rx-medicine-icon ${rx.iconColor}" aria-hidden="true">${rx.iconInitials}</div>
      <div class="rx-card-body">
        <div class="rx-card-top">
          <div>
            <p class="rx-medicine-name">${rx.medicineName} <span style="font-weight:400; color:var(--text-muted); font-size:0.87rem;">${rx.medicineStrength}</span></p>
            <p class="rx-medicine-type">${rx.medicineType}</p>
          </div>
          <span class="rx-status-badge ${rx.status}">
            <span class="status-dot-ind${rx.status === 'active' ? ' pulse' : ''}"></span>
            ${rx.statusLabel}
          </span>
        </div>

        <div class="rx-meta-grid">
          <div class="rx-meta-item">
            <span class="rx-meta-label">Dosage</span>
            <span class="rx-meta-value highlight">${rx.dosage}</span>
          </div>
          <div class="rx-meta-item">
            <span class="rx-meta-label">Frequency</span>
            <span class="rx-meta-value">${rx.frequency}</span>
          </div>
          <div class="rx-meta-item">
            <span class="rx-meta-label">Doctor</span>
            <span class="rx-meta-value cyan">${rx.doctor}</span>
          </div>
          <div class="rx-meta-item">
            <span class="rx-meta-label">Prescribed</span>
            <span class="rx-meta-value">${rx.prescribedDate}</span>
          </div>
          <div class="rx-meta-item">
            <span class="rx-meta-label">Start Date</span>
            <span class="rx-meta-value">${rx.startDate}</span>
          </div>
          <div class="rx-meta-item">
            <span class="rx-meta-label">End Date</span>
            <span class="rx-meta-value">${rx.endDate}</span>
          </div>
        </div>

        <div class="rx-refill-bar ${rx.status === 'refill' ? 'warning' : ''}">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 4v6h6"/><path d="M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
          <span>${rx.refillNote}</span>
        </div>

        <div class="rx-card-footer">
          <button type="button" class="btn-rx primary btn-view-rx" data-id="${rx.id}" aria-label="View prescription details for ${rx.medicineName}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            View Prescription
          </button>
          ${rx.status !== 'completed' ? `
          <button type="button" class="btn-rx refill btn-request-refill" data-id="${rx.id}" aria-label="Request refill for ${rx.medicineName}">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 4v6h6"/><path d="M23 20v-6h-6"/><path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/></svg>
            Request Refill
          </button>` : ''}
        </div>
      </div>
    </div>
  `).join('');

  // Bind buttons
  container.querySelectorAll('.btn-view-rx').forEach(btn => {
    btn.addEventListener('click', () => openPrescriptionModal(btn.dataset.id));
  });
  container.querySelectorAll('.btn-request-refill').forEach(btn => {
    btn.addEventListener('click', () => {
      const rx = PRESCRIPTIONS_DATA.find(r => r.id === btn.dataset.id);
      if (rx) {
        showToast(`Refill request sent for ${rx.medicineName} ${rx.medicineStrength}. Your pharmacy will be notified.`, 'success');
      }
    });
  });
}

// ============================================================
// LAB REPORT CONTROLS
// ============================================================
function initLabControls() {
  const searchInput = document.getElementById('lab-search-input');
  const searchClear = document.getElementById('lab-search-clear');
  const typeSel     = document.getElementById('lab-type-filter');
  const sortSel     = document.getElementById('lab-sort-select');
  const resetBtn    = document.getElementById('lab-reset-btn');

  searchInput?.addEventListener('input', e => {
    labSearch = e.target.value.trim().toLowerCase();
    searchClear?.classList.toggle('visible', labSearch.length > 0);
    renderLabReports();
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    labSearch = '';
    searchClear.classList.remove('visible');
    renderLabReports();
  });

  typeSel?.addEventListener('change', e => { labType = e.target.value; renderLabReports(); });
  sortSel?.addEventListener('change', e => { labSort = e.target.value; renderLabReports(); });

  resetBtn?.addEventListener('click', () => {
    labSearch = ''; labType = 'all'; labSort = 'newest';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    if (typeSel) typeSel.value = 'all';
    if (sortSel) sortSel.value = 'newest';
    renderLabReports();
  });
}

// ============================================================
// RENDER LAB REPORTS
// ============================================================
function renderLabReports() {
  const container  = document.getElementById('lab-list-container');
  const emptyState = document.getElementById('lab-empty-state');
  const countBadge = document.getElementById('lab-count-badge');
  if (!container) return;

  let items = LAB_REPORTS_DATA.filter(lab => {
    if (labType !== 'all' && lab.testType.toLowerCase() !== labType) return false;
    if (labSearch) {
      const q = labSearch;
      if (!lab.testName.toLowerCase().includes(q) &&
          !lab.laboratory.toLowerCase().includes(q) &&
          !lab.orderedBy.toLowerCase().includes(q) &&
          !lab.testType.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  items = [...items].sort((a, b) => {
    const da = new Date(a.reportDate), db = new Date(b.reportDate);
    return labSort === 'oldest' ? da - db : db - da;
  });

  if (countBadge) countBadge.textContent = items.length;

  if (items.length === 0) {
    container.innerHTML = '';
    emptyState?.classList.add('visible');
    return;
  }
  emptyState?.classList.remove('visible');

  container.innerHTML = items.map(lab => `
    <div class="lab-report-row result-${lab.resultStatus}" data-id="${lab.id}">
      <div class="lab-icon-box" aria-hidden="true">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31M14 2v7.31M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"/></svg>
      </div>
      <div class="lab-report-info">
        <h3 class="lab-test-name">${lab.testName}</h3>
        <div class="lab-meta-row">
          <span>${lab.reportDate}</span>
          <span class="lab-meta-sep">•</span>
          <span>${lab.laboratory}</span>
          <span class="lab-meta-sep">•</span>
          <span>Dr: ${lab.orderedBy}</span>
        </div>
        <p class="lab-summary-text">${lab.summary}</p>
      </div>
      <div class="lab-report-right">
        <span class="rx-status-badge ${lab.resultStatus === 'review' ? 'review' : lab.resultStatus === 'pending' ? 'pending' : 'normal'}">
          ${lab.resultLabel}
        </span>
        <div class="lab-report-actions">
          <button type="button" class="btn-rx primary btn-view-lab" data-id="${lab.id}" aria-label="View report: ${lab.testName}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            View Report
          </button>
          <button type="button" class="btn-rx download btn-download-lab" data-id="${lab.id}" aria-label="Download report: ${lab.testName}">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Download
          </button>
        </div>
      </div>
    </div>
  `).join('');

  container.querySelectorAll('.btn-view-lab').forEach(btn => {
    btn.addEventListener('click', () => openLabModal(btn.dataset.id));
  });

  container.querySelectorAll('.btn-download-lab').forEach(btn => {
    btn.addEventListener('click', () => {
      const lab = LAB_REPORTS_DATA.find(l => l.id === btn.dataset.id);
      if (lab) {
        showToast(`Generating PDF for "${lab.testName}"…`, 'info');
        downloadLabReport(lab, btn);
      }
    });
  });
}

// ============================================================
// PRESCRIPTION MODAL
// ============================================================
function initPrescriptionModal() {
  const backdrop = document.getElementById('rx-modal-backdrop');
  const closeBtn = document.getElementById('rx-modal-close');
  const dismissBtn = document.getElementById('rx-modal-dismiss');
  const refillBtn = document.getElementById('rx-modal-refill');
  const downloadBtn = document.getElementById('rx-modal-download');

  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closePrescriptionModal(); });
  closeBtn?.addEventListener('click', closePrescriptionModal);
  dismissBtn?.addEventListener('click', closePrescriptionModal);

  downloadBtn?.addEventListener('click', () => {
    const id = downloadBtn.dataset.rxId;
    const rx = PRESCRIPTIONS_DATA.find(r => r.id === id);
    if (rx) {
      showToast(`Generating PDF for "${rx.medicineName} ${rx.medicineStrength}"…`, 'info');
      downloadPrescription(rx, downloadBtn);
    }
  });

  refillBtn?.addEventListener('click', () => {
    const id = refillBtn.dataset.rxId;
    const rx = PRESCRIPTIONS_DATA.find(r => r.id === id);
    if (rx) {
      closePrescriptionModal();
      showToast(`Refill request sent for ${rx.medicineName} ${rx.medicineStrength}.`, 'success');
    }
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (backdrop?.classList.contains('open')) closePrescriptionModal();
      const labBackdrop = document.getElementById('lab-modal-backdrop');
      if (labBackdrop?.classList.contains('open')) closeLabModal();
    }
  });
}

function openPrescriptionModal(rxId) {
  const rx = PRESCRIPTIONS_DATA.find(r => r.id === rxId);
  if (!rx) return;

  const backdrop = document.getElementById('rx-modal-backdrop');

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setHtml = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };

  set('rx-modal-medicine', `${rx.medicineName} ${rx.medicineStrength}`);
  set('rx-modal-type', rx.medicineType);
  set('rx-modal-dosage', rx.dosage);
  set('rx-modal-frequency', rx.frequency);
  set('rx-modal-route', rx.route);
  set('rx-modal-doctor', `${rx.doctor} — ${rx.doctorRole}`);
  set('rx-modal-prescribed', rx.prescribedDate);
  set('rx-modal-start', rx.startDate);
  set('rx-modal-end', rx.endDate);
  set('rx-modal-duration', rx.duration);
  set('rx-modal-refills', `${rx.refillsRemaining} refills remaining`);
  set('rx-modal-instructions', rx.instructions);
  set('rx-modal-side-effects', rx.sideEffects);

  // Status badge
  const statusEl = document.getElementById('rx-modal-status');
  if (statusEl) {
    statusEl.className = `rx-status-badge ${rx.status}`;
    statusEl.textContent = rx.statusLabel;
  }

  // Download button
  const downloadBtn = document.getElementById('rx-modal-download');
  if (downloadBtn) {
    downloadBtn.dataset.rxId = rx.id;
  }

  // Refill button
  const refillBtn = document.getElementById('rx-modal-refill');
  if (refillBtn) {
    refillBtn.dataset.rxId = rx.id;
    refillBtn.style.display = rx.status === 'completed' ? 'none' : 'inline-flex';
  }

  backdrop?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closePrescriptionModal() {
  document.getElementById('rx-modal-backdrop')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ============================================================
// LAB REPORT MODAL
// ============================================================
function initLabModal() {
  const backdrop   = document.getElementById('lab-modal-backdrop');
  const closeBtn   = document.getElementById('lab-modal-close');
  const dismissBtn = document.getElementById('lab-modal-dismiss');
  const downloadBtn = document.getElementById('lab-modal-download');

  backdrop?.addEventListener('click', e => { if (e.target === backdrop) closeLabModal(); });
  closeBtn?.addEventListener('click', closeLabModal);
  dismissBtn?.addEventListener('click', closeLabModal);

  downloadBtn?.addEventListener('click', () => {
    const id = downloadBtn.dataset.labId;
    const lab = LAB_REPORTS_DATA.find(l => l.id === id);
    if (lab) {
      showToast(`Generating PDF for "${lab.testName}"…`, 'info');
      downloadLabReport(lab, downloadBtn);
    }
  });
}

function openLabModal(labId) {
  const lab = LAB_REPORTS_DATA.find(l => l.id === labId);
  if (!lab) return;

  const backdrop = document.getElementById('lab-modal-backdrop');

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };

  set('lab-modal-test-name', lab.testName);
  set('lab-modal-type', lab.testType);
  set('lab-modal-date', lab.reportDate);
  set('lab-modal-lab', lab.laboratory);
  set('lab-modal-doctor', lab.orderedBy);
  set('lab-modal-summary', lab.summary);

  const statusEl = document.getElementById('lab-modal-status');
  if (statusEl) {
    statusEl.className = `rx-status-badge ${lab.resultStatus === 'review' ? 'review' : lab.resultStatus === 'pending' ? 'pending' : 'normal'}`;
    statusEl.textContent = lab.resultLabel;
  }

  // Build parameters table
  const tbody = document.getElementById('lab-modal-params-body');
  if (tbody && lab.parameters) {
    tbody.innerHTML = lab.parameters.map(p => `
      <tr>
        <td>${p.name}</td>
        <td class="${p.flag === 'flagged' ? 'lab-result-flagged' : 'lab-result-normal'}">${p.value}</td>
        <td style="color:var(--text-muted); font-size:0.78rem;">${p.reference}</td>
        <td><span class="rx-status-badge ${p.flag === 'flagged' ? 'review' : 'normal'}" style="font-size:0.62rem;">${p.flag === 'flagged' ? 'High' : 'Normal'}</span></td>
      </tr>
    `).join('');
  }

  const downloadBtn = document.getElementById('lab-modal-download');
  if (downloadBtn) downloadBtn.dataset.labId = lab.id;

  backdrop?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLabModal() {
  document.getElementById('lab-modal-backdrop')?.classList.remove('open');
  document.body.style.overflow = '';
}

// ============================================================
// TOAST NOTIFICATION HELPER
// ============================================================
function showToast(message, type = 'info') {
  let toast = document.getElementById('rx-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'rx-toast';
    toast.className = 'appt-toast';
    document.body.appendChild(toast);
  }

  const iconSvg = type === 'success'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon success"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : type === 'warning'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon warning"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon info"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  toast.className = `appt-toast ${type} show`;

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => toast.classList.remove('show'), 3500);
}
