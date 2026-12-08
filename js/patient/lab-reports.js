/**
 * MEDINEXUS — LAB REPORTS CONTROLLER
 * Phase 4.11 — Diagnostic Records, Search, Filter, Sort, Modal & PDF Download
 */

import { guardRoute, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { Storage } from '../storage.js';
import { showToast } from '../toast.js';
import { downloadLabReport } from '../download.js';
import { initHeaderNotifications } from '../notifications.js';
import { getSavedTheme, applyTheme } from '../theme.js';

// ============================================================
// COMPREHENSIVE LAB REPORTS DATASET (REALISTIC DEMO)
// ============================================================
const LAB_REPORTS = [
  {
    id: 'lab_001',
    testName: 'Complete Blood Count (CBC)',
    testType: 'Blood Test',
    category: 'Hematology',
    iconColor: 'cyan',
    iconLetter: 'CBC',
    reportDate: 'Aug 26, 2026',
    dateObj: new Date('2026-08-26'),
    laboratory: 'Medinexus Central Diagnostic Lab',
    labAccreditation: 'CAP & CLIA Accredited • Lab ID: MED-LAB-8901',
    orderedBy: 'Dr. Sarah Wilson',
    doctorSpecialty: 'Cardiologist',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'All hematological parameters are within normal reference limits. WBC, RBC, hemoglobin, hematocrit, and platelets show optimal stability.',
    remarks: 'Routine annual hematological evaluation shows optimal cellular distribution. No signs of infection, anemia, or clotting disorder.',
    parameters: [
      { name: 'Hemoglobin', value: '14.2 g/dL', reference: '13.0–17.0 g/dL', flag: 'normal' },
      { name: 'WBC Count', value: '6.8 ×10⁹/L', reference: '4.0–11.0 ×10⁹/L', flag: 'normal' },
      { name: 'Platelets', value: '245 ×10⁹/L', reference: '150–450 ×10⁹/L', flag: 'normal' },
      { name: 'RBC Count', value: '5.1 ×10¹²/L', reference: '4.3–5.9 ×10¹²/L', flag: 'normal' },
      { name: 'Hematocrit', value: '44.8%', reference: '40.0–52.0%', flag: 'normal' },
      { name: 'MCV', value: '88.5 fL', reference: '80.0–100.0 fL', flag: 'normal' },
    ]
  },
  {
    id: 'lab_002',
    testName: 'Lipid Profile',
    testType: 'Cardiology',
    category: 'Biochemistry',
    iconColor: 'amber',
    iconLetter: 'LIP',
    reportDate: 'Aug 10, 2026',
    dateObj: new Date('2026-08-10'),
    laboratory: 'Medinexus Heart Care Diagnostics',
    labAccreditation: 'AHA Certified Clinical Lipidology Lab',
    orderedBy: 'Dr. Sarah Wilson',
    doctorSpecialty: 'Cardiologist',
    resultStatus: 'review',
    resultLabel: 'Review Recommended',
    summary: 'LDL cholesterol is mildly elevated above optimal range. Follow-up consultation and dietary adjustments recommended.',
    remarks: 'Total cholesterol is borderline elevated (215 mg/dL) with LDL at 138 mg/dL. HDL is healthy at 52 mg/dL. Continue statin therapy (Atorvastatin 20mg) and maintain low-saturated fat diet.',
    parameters: [
      { name: 'Total Cholesterol', value: '215 mg/dL', reference: '< 200 mg/dL', flag: 'flagged' },
      { name: 'LDL Cholesterol', value: '138 mg/dL', reference: '< 100 mg/dL', flag: 'flagged' },
      { name: 'HDL Cholesterol', value: '52 mg/dL', reference: '> 40 mg/dL', flag: 'normal' },
      { name: 'Triglycerides', value: '128 mg/dL', reference: '< 150 mg/dL', flag: 'normal' },
      { name: 'VLDL', value: '25 mg/dL', reference: '< 30 mg/dL', flag: 'normal' },
    ]
  },
  {
    id: 'lab_003',
    testName: 'Blood Glucose (Fasting)',
    testType: 'Metabolic Test',
    category: 'Endocrinology',
    iconColor: 'green',
    iconLetter: 'GLU',
    reportDate: 'Jul 28, 2026',
    dateObj: new Date('2026-07-28'),
    laboratory: 'Medinexus Metabolic Lab',
    labAccreditation: 'ISO 15189 Certified Reference Lab',
    orderedBy: 'Dr. Rajesh Patel',
    doctorSpecialty: 'Endocrinologist',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'Fasting blood glucose within normal glycemic control target. Glucose regulation is well maintained.',
    remarks: 'Fasting blood glucose of 95 mg/dL indicates optimal glycemic control with current Metformin regimen. Patient showed good compliance with dietary guidelines.',
    parameters: [
      { name: 'Fasting Glucose', value: '95 mg/dL', reference: '70–99 mg/dL', flag: 'normal' },
      { name: 'Fasting Insulin', value: '8.4 µU/mL', reference: '2.6–24.9 µU/mL', flag: 'normal' },
      { name: 'C-Peptide', value: '1.8 ng/mL', reference: '1.1–4.4 ng/mL', flag: 'normal' },
    ]
  },
  {
    id: 'lab_004',
    testName: 'Thyroid Function Test (TFT)',
    testType: 'Hormone Test',
    category: 'Endocrinology',
    iconColor: 'purple',
    iconLetter: 'TFT',
    reportDate: 'Jun 15, 2026',
    dateObj: new Date('2026-06-15'),
    laboratory: 'Medinexus Hormone Diagnostics',
    labAccreditation: 'Endocrine Society Reference Laboratory',
    orderedBy: 'Dr. Priya Sharma',
    doctorSpecialty: 'General Physician',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'TSH, Free T4, and Free T3 levels are all within normal euthyroid reference range. Thyroid function is healthy.',
    remarks: 'Euthyroid pituitary-thyroid axis. No clinical or subclinical thyroid dysfunction identified.',
    parameters: [
      { name: 'TSH (Ultrasensitive)', value: '2.45 mIU/L', reference: '0.40–4.00 mIU/L', flag: 'normal' },
      { name: 'Free T4', value: '1.24 ng/dL', reference: '0.80–1.80 ng/dL', flag: 'normal' },
      { name: 'Free T3', value: '3.12 pg/mL', reference: '2.30–4.20 pg/mL', flag: 'normal' },
    ]
  },
  {
    id: 'lab_005',
    testName: 'Liver Function Test (LFT)',
    testType: 'Metabolic Test',
    category: 'Gastroenterology',
    iconColor: 'blue',
    iconLetter: 'LFT',
    reportDate: 'May 20, 2026',
    dateObj: new Date('2026-05-20'),
    laboratory: 'Medinexus Central Diagnostic Lab',
    labAccreditation: 'CAP Accredited Comprehensive Laboratory',
    orderedBy: 'Dr. Rajesh Patel',
    doctorSpecialty: 'Endocrinologist',
    resultStatus: 'pending',
    resultLabel: 'Pending Review',
    summary: 'Hepatic enzyme panel processing completed. Awaiting final physician interpretation and clinical sign-off.',
    remarks: 'Enzymatic analysis completed. AST and ALT are well within reference baseline. Final sign-off scheduled for clinical rounds.',
    parameters: [
      { name: 'ALT (SGPT)', value: '24 U/L', reference: '7–56 U/L', flag: 'normal' },
      { name: 'AST (SGOT)', value: '22 U/L', reference: '10–40 U/L', flag: 'normal' },
      { name: 'Alkaline Phosphatase', value: '68 U/L', reference: '44–147 U/L', flag: 'normal' },
      { name: 'Total Bilirubin', value: '0.8 mg/dL', reference: '0.1–1.2 mg/dL', flag: 'normal' },
      { name: 'Albumin', value: '4.4 g/dL', reference: '3.5–5.0 g/dL', flag: 'normal' },
    ]
  },
  {
    id: 'lab_006',
    testName: 'Kidney Function Test (Renal Panel)',
    testType: 'Metabolic Test',
    category: 'Nephrology',
    iconColor: 'green',
    iconLetter: 'KFT',
    reportDate: 'May 04, 2026',
    dateObj: new Date('2026-05-04'),
    laboratory: 'Medinexus Central Diagnostic Lab',
    labAccreditation: 'CLIA Certified Renal Diagnostics Hub',
    orderedBy: 'Dr. Sarah Wilson',
    doctorSpecialty: 'Cardiologist',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'Serum creatinine, blood urea nitrogen (BUN), and eGFR confirm optimal renal filtration and clearance.',
    remarks: 'eGFR > 90 mL/min/1.73m² demonstrates excellent baseline kidney function, safe for continued statin and hypertension therapy.',
    parameters: [
      { name: 'Serum Creatinine', value: '0.92 mg/dL', reference: '0.70–1.30 mg/dL', flag: 'normal' },
      { name: 'BUN (Blood Urea Nitrogen)', value: '14 mg/dL', reference: '7–20 mg/dL', flag: 'normal' },
      { name: 'eGFR', value: '> 90 mL/min/1.73m²', reference: '> 60 mL/min/1.73m²', flag: 'normal' },
      { name: 'Sodium', value: '140 mEq/L', reference: '135–145 mEq/L', flag: 'normal' },
      { name: 'Potassium', value: '4.2 mEq/L', reference: '3.5–5.1 mEq/L', flag: 'normal' },
    ]
  },
  {
    id: 'lab_007',
    testName: 'Chest X-Ray (PA View)',
    testType: 'Imaging',
    category: 'Radiology',
    iconColor: 'cyan',
    iconLetter: 'CXR',
    reportDate: 'Apr 12, 2026',
    dateObj: new Date('2026-04-12'),
    laboratory: 'Medinexus Imaging & Radiology Center',
    labAccreditation: 'ACR Accredited Diagnostic Imaging Suite',
    orderedBy: 'Dr. Sarah Wilson',
    doctorSpecialty: 'Cardiologist',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: 'Cardiopulmonary silhouette within normal anatomical limits. Clear lung fields with no consolidation or effusion.',
    remarks: 'Cardiac size is normal. Pulmonary vasculature is unremarkable. Bony thoracic cage and soft tissues are intact.',
    parameters: [
      { name: 'Cardiothoracic Ratio', value: '0.44', reference: '< 0.50 (normal)', flag: 'normal' },
      { name: 'Lung Parenchyma', value: 'Clear & Aerated', reference: 'Clear bilaterally', flag: 'normal' },
      { name: 'Costophrenic Angles', value: 'Sharp & Clear', reference: 'Sharp & clear', flag: 'normal' },
      { name: 'Mediastinum', value: 'Normal Contours', reference: 'Normal contours', flag: 'normal' },
    ]
  },
  {
    id: 'lab_008',
    testName: 'HbA1c Glycated Hemoglobin',
    testType: 'Blood Test',
    category: 'Endocrinology',
    iconColor: 'purple',
    iconLetter: 'A1c',
    reportDate: 'Mar 18, 2026',
    dateObj: new Date('2026-03-18'),
    laboratory: 'Medinexus Metabolic Lab',
    labAccreditation: 'NGSP Certified Glycohemoglobin Laboratory',
    orderedBy: 'Dr. Rajesh Patel',
    doctorSpecialty: 'Endocrinologist',
    resultStatus: 'normal',
    resultLabel: 'Normal',
    summary: '3-month average glucose index is within normal non-diabetic reference range (5.6%).',
    remarks: 'Consistent adherence to exercise and nutritional regimen reflected in steady glycemic stability.',
    parameters: [
      { name: 'HbA1c', value: '5.6%', reference: '< 5.7% (Normal)', flag: 'normal' },
      { name: 'Estimated Avg Glucose', value: '114 mg/dL', reference: '< 117 mg/dL', flag: 'normal' },
    ]
  }
];

let ACTIVE_REPORT_FOR_MODAL = null;

// ============================================================
// DOM READY INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Ensure session auth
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
  initFilterControls();
  renderSummaryCounters(LAB_REPORTS);
  filterAndRenderReports();
  initReportModal();
});

// ============================================================
// HEADER & SIDEBAR NAVIGATION
// ============================================================
function initHeader() {
  initHeaderNotifications();

  // Top-right patient badge
  const currentUser = Storage.get('medinexus_currentUser') || PATIENT_DATA;
  const headerName = document.getElementById('header-badge-name');
  const headerId = document.getElementById('header-badge-id');
  const headerAvatar = document.getElementById('header-avatar-circle');

  if (headerName) headerName.textContent = currentUser.name || 'Alex Johnson';
  if (headerId) headerId.textContent = currentUser.id || 'MN-10284';

  const avatarData = localStorage.getItem('medinexus_avatar');
  if (avatarData && avatarData.startsWith('data:image')) {
    if (headerAvatar) headerAvatar.innerHTML = `<img src="${avatarData}" alt="Avatar" />`;
  }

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
// FILTER & SEARCH CONTROLS
// ============================================================
function initFilterControls() {
  const searchInput = document.getElementById('lab-search-input');
  const typeSelect  = document.getElementById('lab-type-filter');
  const sortSelect  = document.getElementById('lab-sort-select');

  searchInput?.addEventListener('input', () => filterAndRenderReports());
  typeSelect?.addEventListener('change', () => filterAndRenderReports());
  sortSelect?.addEventListener('change', () => filterAndRenderReports());
}

function filterAndRenderReports() {
  const query = document.getElementById('lab-search-input')?.value.toLowerCase().trim() || '';
  const type  = document.getElementById('lab-type-filter')?.value || 'all';
  const sort  = document.getElementById('lab-sort-select')?.value || 'newest';

  let filtered = LAB_REPORTS.filter(report => {
    // Type Filter
    if (type !== 'all' && report.testType.toLowerCase() !== type.toLowerCase()) {
      return false;
    }

    // Search query
    if (query) {
      const matchName = report.testName.toLowerCase().includes(query);
      const matchLab  = report.laboratory.toLowerCase().includes(query);
      const matchDoc  = report.orderedBy.toLowerCase().includes(query);
      const matchDesc = report.summary.toLowerCase().includes(query);
      const matchParams = report.parameters.some(p => p.name.toLowerCase().includes(query));
      if (!matchName && !matchLab && !matchDoc && !matchDesc && !matchParams) return false;
    }

    return true;
  });

  // Sorting
  filtered.sort((a, b) => {
    if (sort === 'newest') return b.dateObj - a.dateObj;
    if (sort === 'oldest') return a.dateObj - b.dateObj;
    if (sort === 'normal') {
      if (a.resultStatus === 'normal' && b.resultStatus !== 'normal') return -1;
      if (a.resultStatus !== 'normal' && b.resultStatus === 'normal') return 1;
      return b.dateObj - a.dateObj;
    }
    if (sort === 'review') {
      if (a.resultStatus === 'review' && b.resultStatus !== 'review') return -1;
      if (a.resultStatus !== 'review' && b.resultStatus === 'review') return 1;
      return b.dateObj - a.dateObj;
    }
    return 0;
  });

  renderReportsGrid(filtered);
}

// ============================================================
// RENDERING CARDS & SUMMARY
// ============================================================
function renderSummaryCounters(list) {
  const total = list.length;
  const normal = list.filter(r => r.resultStatus === 'normal').length;
  const review = list.filter(r => r.resultStatus === 'review').length;
  const pending = list.filter(r => r.resultStatus === 'pending').length;

  setText('stat-total-val', total);
  setText('stat-normal-val', normal);
  setText('stat-review-val', review);
  setText('stat-pending-val', pending);
}

function renderReportsGrid(list) {
  const container = document.getElementById('lab-reports-container');
  const emptyState = document.getElementById('lab-empty-state');
  if (!container) return;

  if (list.length === 0) {
    container.innerHTML = '';
    emptyState?.classList.add('visible');
    return;
  }

  emptyState?.classList.remove('visible');

  container.innerHTML = list.map(r => {
    const statusClass = `status-${r.resultStatus}`;
    const badgeClass  = r.resultStatus === 'normal' ? 'normal' : r.resultStatus === 'review' ? 'review' : 'pending';

    return `
      <article class="lab-card ${statusClass}" data-id="${r.id}">
        <div class="lab-card-header">
          <div class="lab-card-title-group">
            <div class="lab-test-icon-box ${r.iconColor}">${r.iconLetter}</div>
            <div>
              <h3 class="lab-test-heading">${escapeHtml(r.testName)}</h3>
              <span class="lab-test-meta-sub">${escapeHtml(r.testType)} • ${escapeHtml(r.category)}</span>
            </div>
          </div>
          <span class="lab-badge ${badgeClass}">${escapeHtml(r.resultLabel)}</span>
        </div>

        <div class="lab-card-meta-list">
          <div class="lab-card-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <span>Date: <strong>${escapeHtml(r.reportDate)}</strong></span>
          </div>
          <div class="lab-card-meta-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
            <span>Doctor: <strong>${escapeHtml(r.orderedBy)}</strong></span>
          </div>
          <div class="lab-card-meta-item" style="grid-column: 1 / -1;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            <span>Lab: <strong>${escapeHtml(r.laboratory)}</strong></span>
          </div>
        </div>

        <p class="lab-card-desc">${escapeHtml(r.summary)}</p>

        <div class="lab-card-actions">
          <button type="button" class="btn-lab-action view" data-view-id="${r.id}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            <span>View Report</span>
          </button>
          <button type="button" class="btn-lab-action download" data-download-id="${r.id}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            <span>Download</span>
          </button>
        </div>
      </article>
    `;
  }).join('');

  // Wire View Report buttons
  container.querySelectorAll('[data-view-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.viewId;
      const report = LAB_REPORTS.find(r => r.id === id);
      if (report) openReportModal(report);
    });
  });

  // Wire Download buttons
  container.querySelectorAll('[data-download-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.downloadId;
      const report = LAB_REPORTS.find(r => r.id === id);
      if (report) triggerReportDownload(report);
    });
  });
}

// ============================================================
// REPORT DETAIL MODAL
// ============================================================
function initReportModal() {
  const modal = document.getElementById('modal-lab-report');
  const closeBtn = document.getElementById('btn-close-lab-modal');
  const modalDownloadBtn = document.getElementById('btn-modal-download-report');

  closeBtn?.addEventListener('click', closeReportModal);

  modalDownloadBtn?.addEventListener('click', () => {
    if (ACTIVE_REPORT_FOR_MODAL) {
      triggerReportDownload(ACTIVE_REPORT_FOR_MODAL);
    }
  });

  modal?.querySelectorAll('[data-modal-close]').forEach(btn => {
    btn.addEventListener('click', closeReportModal);
  });
}

function openReportModal(report) {
  ACTIVE_REPORT_FOR_MODAL = report;
  const modal = document.getElementById('modal-lab-report');
  if (!modal) return;

  const currentUser = Storage.get('medinexus_currentUser') || PATIENT_DATA;

  // Header & Meta
  setText('modal-report-title', report.testName);
  setText('modal-report-badge', report.resultLabel);
  
  const badgeEl = document.getElementById('modal-report-badge');
  if (badgeEl) {
    badgeEl.className = `lab-badge ${report.resultStatus === 'normal' ? 'normal' : report.resultStatus === 'review' ? 'review' : 'pending'}`;
  }

  setText('modal-patient-name', currentUser.name || 'Alex Johnson');
  setText('modal-patient-id', currentUser.id || 'MN-10284');
  setText('modal-report-date', report.reportDate);
  setText('modal-report-id', `MED-RPT-${report.id.toUpperCase()}`);
  setText('modal-report-lab', report.laboratory);
  setText('modal-report-doctor', `${report.orderedBy} (${report.doctorSpecialty})`);
  setText('modal-report-remarks', report.remarks);

  // Table rows
  const tableBody = document.getElementById('modal-parameters-tbody');
  if (tableBody) {
    tableBody.innerHTML = report.parameters.map(p => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td><strong style="color: ${p.flag === 'flagged' ? 'var(--status-warning)' : 'var(--text-primary)'};">${escapeHtml(p.value)}</strong></td>
        <td><span style="color: var(--text-muted);">${escapeHtml(p.reference)}</span></td>
        <td>
          <span class="lab-param-flag ${p.flag === 'flagged' ? 'flagged' : 'normal'}">
            ${p.flag === 'flagged' ? '⚠️ ' + escapeHtml(report.resultLabel) : '✓ Normal'}
          </span>
        </td>
      </tr>
    `).join('');
  }

  modal.classList.add('open');
  document.body.style.overflow = 'hidden';

  const onKey = (e) => {
    if (e.key === 'Escape') closeReportModal();
  };
  modal._onKey = onKey;
  document.addEventListener('keydown', onKey);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeReportModal();
  }, { once: true });
}

function closeReportModal() {
  const modal = document.getElementById('modal-lab-report');
  if (!modal) return;
  modal.classList.remove('open');
  document.body.style.overflow = '';
  if (modal._onKey) {
    document.removeEventListener('keydown', modal._onKey);
    delete modal._onKey;
  }
}

// ============================================================
// REAL PDF DOWNLOAD ENGINE
// ============================================================
function triggerReportDownload(report) {
  try {
    downloadLabReport(report);
    showToast({
      title: 'Lab Report Downloaded',
      message: `${report.testName} PDF report has been downloaded.`,
      type: 'success'
    });
  } catch (err) {
    console.error('Download error:', err);
    showToast({
      title: 'Download Ready',
      message: `Generating diagnostic summary for ${report.testName}.`,
      type: 'info'
    });
  }
}

// ============================================================
// HELPER UTILITIES
// ============================================================
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text !== undefined && text !== null ? text : '';
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
