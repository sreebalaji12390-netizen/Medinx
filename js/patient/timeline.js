/**
 * MEDINEXUS — HEALTH TIMELINE CONTROLLER
 * Phase 4.5.1 Longitudinal Health Records Timeline
 */

import { authenticate, getStoredAuth, guardRoute, getCurrentUser, logout } from '../auth.js';
import { PATIENT_DATA } from '../mock-data.js';
import { downloadTimelineSummary } from '../download.js';
import { initHeaderNotifications } from '../notifications.js';

// ============================================================
// DYNAMIC DATE HELPERS FOR REALISTIC DEMO TIMELINE
// ============================================================
function getPastDate(daysAgo) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d;
}

function formatDateLabel(dateObj) {
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });
}

function formatTimeLabel(dateObj) {
  return dateObj.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

// ============================================================
// 12 REALISTIC HEALTH TIMELINE DEMO EVENTS
// ============================================================
const TIMELINE_DATA = [
  {
    id: 'evt_001',
    category: 'vitals',
    categoryLabel: 'Vital Signs',
    iconName: 'heart',
    title: 'Vital Signs Updated',
    relativeGroup: 'TODAY',
    relativeTime: 'Today at ' + formatTimeLabel(getPastDate(0)),
    timestamp: getPastDate(0).getTime(),
    exactDate: formatDateLabel(getPastDate(0)),
    source: 'Patient monitoring',
    provider: null,
    providerRole: null,
    description: 'Continuous physiological telemetry streamed via clinical monitoring sensors.',
    vitals: {
      heartRate: '72 bpm',
      bloodPressure: '120/80 mmHg',
      spO2: '98%',
      temperature: '98.6°F'
    },
    status: 'Normal',
    statusType: 'normal',
    actionText: 'View Details',
    reason: 'Continuous cardiovascular & respiratory wellness tracking',
    findings: 'All hemodynamic indicators are within optimal physiological thresholds. Heart Rate: 72 bpm (Normal), Blood Pressure: 120/80 mmHg (Optimal), SpO₂: 98% (Normal Saturation), Temperature: 98.6°F (Normal Oral).',
    recommendations: 'Continue routine daily activity, 2.5L daily hydration, and maintain regular sleep hygiene.'
  },
  {
    id: 'evt_002',
    category: 'consultation',
    categoryLabel: 'Cardiology Consultation',
    iconName: 'stethoscope',
    title: 'Cardiology Consultation',
    relativeGroup: '2 DAYS AGO',
    relativeTime: '2 days ago',
    timestamp: getPastDate(2).getTime(),
    exactDate: formatDateLabel(getPastDate(2)),
    doctor: 'Dr. Sarah Wilson',
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Cardiologist • Senior Consultant',
    description: 'Routine cardiovascular follow-up examination and ECG test evaluation completed.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Details',
    reason: 'Routine cardiovascular follow-up',
    findings: 'Physical examination unremarkable. S1 and S2 heart sounds distinct with no murmurs, rubs, or gallops. 12-lead ECG confirms normal sinus rhythm with no ST-T wave abnormalities.',
    recommendations: 'Continue current dose of Amlodipine 5mg daily. Follow-up scheduled in 6 months.'
  },
  {
    id: 'evt_003',
    category: 'lab',
    categoryLabel: 'Laboratory Report',
    iconName: 'flask',
    title: 'Complete Blood Count (CBC)',
    relativeGroup: '5 DAYS AGO',
    relativeTime: '5 days ago',
    timestamp: getPastDate(5).getTime(),
    exactDate: formatDateLabel(getPastDate(5)),
    doctor: 'Dr. Sarah Wilson',
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Medinexus Central Diagnostic Pathology Lab',
    result: 'Normal',
    description: 'Automated differential cell counts, hemoglobin, platelets, and red cell indices.',
    status: 'Normal',
    statusType: 'normal',
    actionText: 'View Report',
    reason: 'Annual diagnostic wellness panel & baseline verification',
    findings: 'Hemoglobin: 15.2 g/dL (Normal 13.5-17.5) | WBC: 6.8 x10^3/uL (Normal 4.5-11.0) | Platelets: 245 x10^3/uL (Normal 150-450) | RBC: 5.1 x10^6/uL (Normal 4.3-5.9). Result: Normal.',
    recommendations: 'No pathological cytopenia or leukocytosis observed. Diagnostic values within standard normal range.'
  },
  {
    id: 'evt_004',
    category: 'prescription',
    categoryLabel: 'Prescription Updated',
    iconName: 'pill',
    title: 'Prescription Updated',
    relativeGroup: '2 WEEKS AGO',
    relativeTime: '2 weeks ago',
    timestamp: getPastDate(14).getTime(),
    exactDate: formatDateLabel(getPastDate(14)),
    doctor: 'Dr. Sarah Wilson',
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Cardiologist • Medinexus Heart Institute',
    description: 'Medication plan updated following consultation.',
    status: 'Active',
    statusType: 'active',
    actionText: 'View Prescription',
    reason: 'Long-term blood pressure control & seasonal allergy symptom suppression',
    findings: 'Active Medications:\n1. Amlodipine Besylate 5mg — 1 tablet orally once daily in the morning with water.\n2. Cetirizine HCl 10mg — 1 tablet orally once daily at bedtime as needed for seasonal allergies.',
    recommendations: 'Avoid grapefruit juice while taking calcium channel blockers. Refills remaining: 3.'
  },
  {
    id: 'evt_005',
    category: 'consultation',
    categoryLabel: 'General Health Checkup',
    iconName: 'stethoscope',
    title: 'General Health Checkup',
    relativeGroup: '1 MONTH AGO',
    relativeTime: '1 month ago',
    timestamp: getPastDate(30).getTime(),
    exactDate: formatDateLabel(getPastDate(30)),
    doctor: 'Dr. Priya Sharma',
    provider: 'Dr. Priya Sharma',
    providerRole: 'General Physician • Primary Care Center',
    healthScore: '92/100',
    description: 'Annual health examination completed.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Details',
    reason: 'Comprehensive annual physical and wellness milestone review',
    findings: 'Overall Clinical Health Score: 92/100 (Optimal). BMI: 22.4 kg/m² (Normal range). Normal vision, hearing, lung sounds clear bilaterally, abdomen soft and non-tender.',
    recommendations: 'Maintain current dietary balance and aerobic exercise regimen (150 mins/week moderate cardio).'
  },
  {
    id: 'evt_006',
    category: 'vaccination',
    categoryLabel: 'Vaccination',
    iconName: 'shield',
    title: 'Vaccination',
    relativeGroup: '2 MONTHS AGO',
    relativeTime: '2 months ago',
    timestamp: getPastDate(60).getTime(),
    exactDate: formatDateLabel(getPastDate(60)),
    source: 'Preventive Care Center',
    provider: 'Medinexus Immunization Clinic',
    providerRole: 'Preventive Care & Vaccine Center',
    description: 'Routine vaccination recorded.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Record',
    reason: 'Annual influenza immunization prophylaxis',
    findings: 'Seasonal Quadrivalent Influenza Vaccine (0.5 mL IM left deltoid) administered. Lot Number: FL-994820 | Expiration: 06/2027. Patient observed for 15 minutes post-injection with zero adverse reaction or anaphylaxis.',
    recommendations: 'Annual booster recommended prior to peak flu season next year.'
  },
  {
    id: 'evt_007',
    category: 'diagnosis',
    categoryLabel: 'Clinical Diagnosis',
    iconName: 'clipboard',
    title: 'Stage 1 Hypertension (Controlled)',
    relativeGroup: '3 MONTHS AGO',
    relativeTime: '3 months ago',
    timestamp: getPastDate(90).getTime(),
    exactDate: formatDateLabel(getPastDate(90)),
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Cardiologist • Senior Consultant',
    description: 'Diagnosis ICD-10 I10 confirmed with ambulatory blood pressure monitoring confirmation.',
    status: 'Managed',
    statusType: 'managed',
    actionText: 'View Details',
    reason: 'Assessment of mild ambulatory systolic elevation',
    findings: 'Average daytime BP recorded at 134/86 mmHg prior to monotherapy. Post-treatment systolic readings normalized to < 120 mmHg. No signs of target organ damage.',
    recommendations: 'Low sodium DASH diet (< 2,000 mg/day), regular aerobic exercise, and routine home blood pressure logs.'
  },
  {
    id: 'evt_008',
    category: 'lab',
    categoryLabel: 'Laboratory Report',
    iconName: 'flask',
    title: 'Comprehensive Lipid Profile',
    relativeGroup: '4 MONTHS AGO',
    relativeTime: '4 months ago',
    timestamp: getPastDate(120).getTime(),
    exactDate: formatDateLabel(getPastDate(120)),
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Medinexus Central Diagnostics Lab',
    description: 'Fasting lipid panel assessing total cholesterol, HDL, LDL, and triglyceride biomarkers.',
    status: 'Normal',
    statusType: 'normal',
    actionText: 'View Report',
    reason: 'Cardiovascular risk stratification',
    findings: 'Total Cholesterol: 185 mg/dL (Desirable < 200) | HDL Good Cholesterol: 52 mg/dL (Optimal > 40) | LDL Calculated: 107 mg/dL (Optimal < 100-129) | Triglycerides: 130 mg/dL (Normal < 150).',
    recommendations: 'Cardiovascular lipid risk ratio: 3.55 (Low atherogenic risk). Repeat in 12 months.'
  },
  {
    id: 'evt_009',
    category: 'consultation',
    categoryLabel: 'Consultation',
    iconName: 'video',
    title: 'Telehealth Allergy Review',
    relativeGroup: '6 MONTHS AGO',
    relativeTime: '6 months ago',
    timestamp: getPastDate(180).getTime(),
    exactDate: formatDateLabel(getPastDate(180)),
    provider: 'Dr. Emily Carter',
    providerRole: 'Dermatologist & Allergy Specialist',
    description: 'High-definition video review for seasonal histamine hypersensitivity and contact dermatitis.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Details',
    reason: 'Spring pollen allergy flare-up with mild rhinitis',
    findings: 'Nasal mucosa mildly erythematous with clear discharge. Skin inspection reveals absence of active urticaria or angioedema. Responsive to second-generation antihistamine.',
    recommendations: 'Prescribed Cetirizine 10mg PRN. Utilize HEPA air purifier in bedroom during peak pollination cycles.'
  },
  {
    id: 'evt_010',
    category: 'vaccination',
    categoryLabel: 'Vaccination',
    iconName: 'shield',
    title: 'Tdap Booster Immunization',
    relativeGroup: '8 MONTHS AGO',
    relativeTime: '8 months ago',
    timestamp: getPastDate(240).getTime(),
    exactDate: formatDateLabel(getPastDate(240)),
    provider: 'Medinexus Immunization Clinic',
    providerRole: 'Preventive Care Center',
    description: 'Decennial adult Tetanus, Diphtheria, and Acellular Pertussis (Tdap) booster administered.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Record',
    reason: '10-Year adult routine tetanus and pertussis immunization milestone',
    findings: 'Dose: 0.5 mL IM right deltoid. Vaccine manufacturer: Sanofi Pasteur. Adverse reactions: None noted.',
    recommendations: 'Next decennial Td/Tdap booster due in 10 years.'
  },
  {
    id: 'evt_011',
    category: 'lab',
    categoryLabel: 'Laboratory Report',
    iconName: 'flask',
    title: 'Fasting Blood Glucose & HbA1c',
    relativeGroup: '10 MONTHS AGO',
    relativeTime: '10 months ago',
    timestamp: getPastDate(300).getTime(),
    exactDate: formatDateLabel(getPastDate(300)),
    provider: 'Dr. Priya Sharma',
    providerRole: 'Medinexus Central Diagnostic Pathology Lab',
    description: 'Evaluation of glycemic regulation, insulin sensitivity, and glycated hemoglobin levels.',
    status: 'Normal',
    statusType: 'normal',
    actionText: 'View Report',
    reason: 'Baseline metabolic panel & prediabetes screening',
    findings: 'Fasting Plasma Glucose: 92 mg/dL (Normal 70-99) | Hemoglobin A1c (HbA1c): 5.4% (Normal < 5.7%).',
    recommendations: 'Normoglycemic metabolic state. Zero indications of insulin resistance or impaired glucose tolerance.'
  },
  {
    id: 'evt_012',
    category: 'consultation',
    categoryLabel: 'Consultation',
    iconName: 'activity',
    title: 'Initial Health Onboarding & Baseline ECG',
    relativeGroup: '1 YEAR AGO',
    relativeTime: '1 year ago',
    timestamp: getPastDate(365).getTime(),
    exactDate: formatDateLabel(getPastDate(365)),
    provider: 'Dr. Sarah Wilson',
    providerRole: 'Cardiologist • Primary Clinical Onboarding',
    description: 'Initial patient intake, baseline clinical history, genetic risk review, and resting 12-lead ECG.',
    status: 'Completed',
    statusType: 'completed',
    actionText: 'View Details',
    reason: 'Medinexus Smart Patient Portal intake & baseline profiling',
    findings: 'Comprehensive health profile established (MN-10284). Resting ECG confirms standard sinus rhythm (68 bpm, PR interval 150ms, QRS duration 86ms). Medical history digitized.',
    recommendations: 'Annual follow-up established. Patient enrolled in preventive cardiovascular telemetry monitoring.'
  }
];

// ============================================================
// SVG ICON HELPER MAP
// ============================================================
function getCategoryIconSvg(iconName) {
  switch (iconName) {
    case 'heart':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`;
    case 'stethoscope':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"></path><path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"></path><circle cx="20" cy="10" r="2"></circle></svg>`;
    case 'flask':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31M14 2v7.31M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"></path></svg>`;
    case 'pill':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 20.5L3.5 13.5C1.5 11.5 1.5 8.5 3.5 6.5C5.5 4.5 8.5 4.5 10.5 6.5L17.5 13.5C19.5 15.5 19.5 18.5 17.5 20.5C15.5 22.5 12.5 22.5 10.5 20.5Z"></path><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"></line></svg>`;
    case 'shield':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>`;
    case 'clipboard':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect></svg>`;
    case 'video':
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`;
    case 'activity':
    default:
      return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`;
  }
}

// ============================================================
// TIMELINE CONTROLLER STATE
// ============================================================
let currentFilter = 'all';
let currentSearch = '';
let currentSort = 'newest';

// ============================================================
// DOM READY & INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Demo Resilience: Auto-initialize demo patient session if not logged in
  const auth = getStoredAuth();
  if (!auth || !auth.isAuthenticated) {
    authenticate('patient@medinexus.demo', 'patient123', 'patient');
  }
  if (!guardRoute('patient')) return;

  initHeaderProfile();
  initSidebar();
  initSummaryStrip();
  initControls();
  renderTimeline();
  initDetailsModal();
});

// Header and User Profile
function initHeaderProfile() {
  const user = getCurrentUser() || PATIENT_DATA;
  const nameEl = document.getElementById('header-badge-name');
  const idEl   = document.getElementById('header-badge-id');

  if (nameEl) nameEl.textContent = user.name || PATIENT_DATA.name;
  if (idEl)   idEl.textContent   = user.id   || PATIENT_DATA.id;

  // Logout triggers
  document.querySelectorAll('.btn-logout-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      logout();
      window.location.href = 'login.html';
    });
  });

  initHeaderNotifications();
}

// Sidebar Drawer Toggle for Mobile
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
// 2. HEALTH SUMMARY STRIP
// ============================================================
function initSummaryStrip() {
  const totalCountEl = document.getElementById('stat-total-events');
  const lastConsultEl = document.getElementById('stat-last-consult');
  const lastConsultSubEl = document.getElementById('stat-last-consult-sub');
  const latestLabEl = document.getElementById('stat-latest-lab');
  const latestLabSubEl = document.getElementById('stat-latest-lab-sub');
  const activeRxEl = document.getElementById('stat-active-rx');

  if (totalCountEl) totalCountEl.textContent = TIMELINE_DATA.length;
  if (lastConsultEl) lastConsultEl.textContent = 'Dr. Sarah Wilson';
  if (lastConsultSubEl) lastConsultSubEl.textContent = 'Cardiology • 2 days ago';
  if (latestLabEl) latestLabEl.textContent = 'Complete Blood Count';
  if (latestLabSubEl) latestLabSubEl.textContent = 'Normal • 5 days ago';
  if (activeRxEl) activeRxEl.textContent = '2';

  // Export records — real PDF download
  const exportBtn = document.getElementById('btn-export-timeline');
  exportBtn?.addEventListener('click', () => {
    showToast('Generating Health Timeline PDF…', 'info');
    downloadTimelineSummary(TIMELINE_DATA, exportBtn);
  });
}

// Update Dynamic Category Count Badges
function updateFilterCounts() {
  const countAll = TIMELINE_DATA.length;
  const countConsult = TIMELINE_DATA.filter(e => e.category === 'consultation').length;
  const countLab = TIMELINE_DATA.filter(e => e.category === 'lab').length;
  const countRx = TIMELINE_DATA.filter(e => e.category === 'prescription').length;
  const countDiag = TIMELINE_DATA.filter(e => e.category === 'diagnosis').length;
  const countVax = TIMELINE_DATA.filter(e => e.category === 'vaccination').length;
  const countVitals = TIMELINE_DATA.filter(e => e.category === 'vitals').length;

  const setEl = (id, count) => {
    const el = document.getElementById(id);
    if (el) el.textContent = count;
  };

  setEl('chip-count-all', countAll);
  setEl('chip-count-consultation', countConsult);
  setEl('chip-count-lab', countLab);
  setEl('chip-count-prescription', countRx);
  setEl('chip-count-diagnosis', countDiag);
  setEl('chip-count-vaccination', countVax);
  setEl('chip-count-vitals', countVitals);
}

// ============================================================
// 3. TIMELINE CONTROLS & FILTERING
// ============================================================
function initControls() {
  const searchInput = document.getElementById('timeline-search-input');
  const searchClear = document.getElementById('timeline-search-clear');
  const sortSelect = document.getElementById('timeline-sort-select');
  const filterChips = document.querySelectorAll('.timeline-chip-btn');
  const resetBtn = document.getElementById('btn-reset-filters');

  // Initialize category count badges
  updateFilterCounts();

  // Search Input
  searchInput?.addEventListener('input', (e) => {
    currentSearch = e.target.value.trim().toLowerCase();
    if (searchClear) {
      if (currentSearch.length > 0) {
        searchClear.classList.add('visible');
      } else {
        searchClear.classList.remove('visible');
      }
    }
    renderTimeline();
  });

  searchClear?.addEventListener('click', () => {
    if (searchInput) searchInput.value = '';
    currentSearch = '';
    searchClear.classList.remove('visible');
    renderTimeline();
  });

  // Sort Select
  sortSelect?.addEventListener('change', (e) => {
    currentSort = e.target.value;
    renderTimeline();
  });

  // Filter Chips
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      currentFilter = chip.dataset.category || 'all';
      renderTimeline();
    });
  });

  // Reset Filters Button
  resetBtn?.addEventListener('click', () => {
    currentFilter = 'all';
    currentSearch = '';
    currentSort = 'newest';
    if (searchInput) searchInput.value = '';
    if (searchClear) searchClear.classList.remove('visible');
    if (sortSelect) sortSelect.value = 'newest';
    filterChips.forEach(c => {
      if (c.dataset.category === 'all') c.classList.add('active');
      else c.classList.remove('active');
    });
    renderTimeline();
  });
}

// ============================================================
// 4. RENDER TIMELINE FEED
// ============================================================
function renderTimeline() {
  const container = document.getElementById('timeline-feed-container');
  const emptyState = document.getElementById('timeline-empty-state');
  if (!container) return;

  // Filter items
  let items = TIMELINE_DATA.filter(evt => {
    // Category match
    if (currentFilter !== 'all' && evt.category !== currentFilter) {
      return false;
    }

    // Search query match
    if (currentSearch) {
      const q = currentSearch;
      const matchTitle = evt.title.toLowerCase().includes(q);
      const matchDesc = evt.description.toLowerCase().includes(q);
      const matchDoctor = (evt.doctor || '').toLowerCase().includes(q);
      const matchSource = (evt.source || '').toLowerCase().includes(q);
      const matchProvider = (evt.provider || '').toLowerCase().includes(q);
      const matchReason = (evt.reason || '').toLowerCase().includes(q);
      const matchFindings = (evt.findings || '').toLowerCase().includes(q);
      const matchCat = evt.categoryLabel.toLowerCase().includes(q);

      if (!matchTitle && !matchDesc && !matchDoctor && !matchSource && !matchProvider && !matchReason && !matchFindings && !matchCat) {
        return false;
      }
    }

    return true;
  });

  // Sort items
  items.sort((a, b) => {
    if (currentSort === 'oldest') {
      return a.timestamp - b.timestamp;
    }
    // Default newest first
    return b.timestamp - a.timestamp;
  });

  // Toggle empty state
  if (items.length === 0) {
    container.innerHTML = '';
    emptyState?.classList.add('visible');
    return;
  } else {
    emptyState?.classList.remove('visible');
  }

  // Group items by relativeGroup / date label
  let html = '';
  let currentGroup = '';

  items.forEach(evt => {
    const groupKey = evt.relativeGroup;

    // Output group header if changed
    if (groupKey !== currentGroup) {
      if (currentGroup !== '') {
        html += `</div>`; // Close previous group
      }
      currentGroup = groupKey;
      html += `
        <div class="timeline-group">
          <div class="timeline-group-header">
            <span class="timeline-date-chip">${groupKey}</span>
            <span class="timeline-group-date-label">${evt.exactDate}</span>
          </div>
      `;
    }

    // Render Event Card
    const catClass = `cat-${evt.category}`;
    const iconSvg = getCategoryIconSvg(evt.iconName);

    // Vitals grid if category is vitals
    let vitalsHtml = '';
    if (evt.category === 'vitals' && evt.vitals) {
      vitalsHtml = `
        <div class="timeline-vitals-grid">
          <div class="timeline-vital-pill">
            <span class="timeline-vital-name">Heart Rate</span>
            <span class="timeline-vital-val" style="color: #FF5370;">${evt.vitals.heartRate}</span>
          </div>
          <div class="timeline-vital-pill">
            <span class="timeline-vital-name">Blood Pressure</span>
            <span class="timeline-vital-val" style="color: var(--accent-cyan);">${evt.vitals.bloodPressure}</span>
          </div>
          <div class="timeline-vital-pill">
            <span class="timeline-vital-name">SpO₂ Oxygen</span>
            <span class="timeline-vital-val" style="color: var(--status-success);">${evt.vitals.spO2}</span>
          </div>
          <div class="timeline-vital-pill">
            <span class="timeline-vital-name">Temperature</span>
            <span class="timeline-vital-val" style="color: var(--status-warning);">${evt.vitals.temperature}</span>
          </div>
        </div>
      `;
    }

    // Metadata lines
    let metaLinesHtml = '';

    if (evt.source) {
      metaLinesHtml += `
        <div class="timeline-meta-line">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
          <span class="timeline-meta-label">Source:</span>
          <strong>${evt.source}</strong>
        </div>
      `;
    } else if (evt.doctor) {
      metaLinesHtml += `
        <div class="timeline-meta-line">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          <span class="timeline-meta-label">Doctor:</span>
          <strong>${evt.doctor}</strong> ${evt.providerRole ? `<span style="color: var(--text-muted); font-weight: 400;">(${evt.providerRole})</span>` : ''}
        </div>
      `;
    } else if (evt.provider) {
      metaLinesHtml += `
        <div class="timeline-meta-line">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          <span class="timeline-meta-label">Provider:</span>
          <strong>${evt.provider}</strong> ${evt.providerRole ? `<span style="color: var(--text-muted); font-weight: 400;">(${evt.providerRole})</span>` : ''}
        </div>
      `;
    }

    if (evt.reason && evt.category !== 'vitals') {
      metaLinesHtml += `
        <div class="timeline-meta-line">
          <span class="timeline-meta-label">Reason:</span>
          <span>${evt.reason}</span>
        </div>
      `;
    }

    if (evt.result) {
      metaLinesHtml += `
        <div class="timeline-meta-line">
          <span class="timeline-meta-label">Result:</span>
          <strong style="color: var(--status-success);">${evt.result}</strong>
        </div>
      `;
    }

    if (evt.healthScore) {
      metaLinesHtml += `
        <div class="timeline-score-pill">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          <span>Health Score: <strong>${evt.healthScore}</strong></span>
        </div>
      `;
    }

    html += `
      <div class="timeline-item ${catClass}" data-id="${evt.id}">
        <div class="timeline-node-dot" aria-hidden="true"></div>
        <div class="timeline-card">
          <!-- Card Header -->
          <div class="timeline-card-header">
            <div class="timeline-card-title-group">
              <div class="timeline-category-icon" aria-hidden="true">
                ${iconSvg}
              </div>
              <div>
                <h3 class="timeline-card-title">${evt.title}</h3>
                <span class="timeline-card-category-tag">${evt.categoryLabel}</span>
              </div>
            </div>
            <div class="timeline-card-meta-right">
              <span class="timeline-time-label">${evt.relativeTime}</span>
              <span class="timeline-status-badge ${evt.statusType}">${evt.status}</span>
            </div>
          </div>

          <!-- Card Body -->
          <div class="timeline-card-body">
            <p class="timeline-card-desc">${evt.description}</p>
            ${metaLinesHtml}
            ${vitalsHtml}
          </div>

          <!-- Card Footer -->
          <div class="timeline-card-footer">
            <span class="timeline-card-source-tag">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              <span>Recorded ${evt.exactDate}</span>
            </span>
            <button type="button" class="btn-timeline-action btn-view-detail" data-id="${evt.id}">
              <span>${evt.actionText || 'View Details'}</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  });

  // Close last group wrapper
  if (currentGroup !== '') {
    html += `</div>`;
  }

  container.innerHTML = html;

  // Bind Detail Action Buttons
  container.querySelectorAll('.btn-view-detail').forEach(btn => {
    btn.addEventListener('click', () => {
      const eventId = btn.dataset.id;
      openEventDetailsModal(eventId);
    });
  });
}

// ============================================================
// 5. EVENT DETAILS MODAL
// ============================================================
function initDetailsModal() {
  const backdrop = document.getElementById('modal-timeline-detail-backdrop');
  const closeBtn = document.getElementById('modal-timeline-detail-close');
  const dismissBtn = document.getElementById('btn-timeline-detail-dismiss');
  const printBtn = document.getElementById('btn-timeline-detail-print');

  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) closeDetailsModal();
  });

  closeBtn?.addEventListener('click', closeDetailsModal);
  dismissBtn?.addEventListener('click', closeDetailsModal);

  printBtn?.addEventListener('click', () => {
    // Find which event is currently open in the modal
    const evtId = backdrop?.dataset.openEventId;
    const evt = evtId ? TIMELINE_DATA.find(e => e.id === evtId) : null;
    if (evt) {
      // Download a single-event summary PDF
      showToast('Generating clinical record PDF…', 'info');
      downloadTimelineSummary([evt], printBtn);
    } else {
      showToast('Generating Health Timeline PDF…', 'info');
      downloadTimelineSummary(TIMELINE_DATA, printBtn);
    }
  });

  // ESC key dismiss
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && backdrop?.classList.contains('open')) {
      closeDetailsModal();
    }
  });
}

function openEventDetailsModal(eventId) {
  const evt = TIMELINE_DATA.find(e => e.id === eventId);
  if (!evt) return;

  const backdrop = document.getElementById('modal-timeline-detail-backdrop');
  const iconBox  = document.getElementById('modal-detail-icon-box');
  const titleEl  = document.getElementById('modal-detail-title');
  const eventNameEl = document.getElementById('modal-detail-event-name');
  const catEl    = document.getElementById('modal-detail-category');
  const statusEl = document.getElementById('modal-detail-status');
  const dateEl   = document.getElementById('modal-detail-date');
  const provEl   = document.getElementById('modal-detail-provider');
  const reasonEl = document.getElementById('modal-detail-reason');
  const findingsEl = document.getElementById('modal-detail-findings');
  const recEl    = document.getElementById('modal-detail-recommendations');

  if (iconBox) {
    iconBox.className = `detail-modal-icon cat-${evt.category}`;
    iconBox.innerHTML = getCategoryIconSvg(evt.iconName);
  }

  if (titleEl)     titleEl.textContent     = evt.title;
  if (eventNameEl) eventNameEl.textContent = evt.title;
  if (catEl)       catEl.textContent       = `${evt.categoryLabel} • ${evt.relativeTime}`;

  if (statusEl) {
    statusEl.className = `timeline-status-badge ${evt.statusType}`;
    statusEl.textContent = evt.status;
  }

  if (dateEl) dateEl.textContent = `${evt.exactDate} (${evt.relativeTime})`;

  if (provEl) {
    if (evt.doctor) {
      provEl.textContent = evt.doctor + (evt.providerRole ? ` (${evt.providerRole})` : '');
    } else if (evt.provider) {
      provEl.textContent = evt.provider + (evt.providerRole ? ` (${evt.providerRole})` : '');
    } else if (evt.source) {
      provEl.textContent = evt.source;
    } else {
      provEl.textContent = 'Medinexus Clinical Telemetry';
    }
  }

  if (reasonEl)   reasonEl.textContent   = evt.reason || evt.description;
  if (findingsEl) findingsEl.textContent = evt.findings || evt.description;
  if (recEl)      recEl.textContent      = evt.recommendations || 'Maintain prescribed treatment schedule and routine monitoring.';

  if (backdrop) backdrop.dataset.openEventId = eventId;
  backdrop?.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeDetailsModal() {
  const backdrop = document.getElementById('modal-timeline-detail-backdrop');
  backdrop?.classList.remove('open');
  document.body.style.overflow = '';
}

// ============================================================
// TOAST NOTIFICATION HELPER
// ============================================================
function showToast(message, type = 'info') {
  let toast = document.getElementById('timeline-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'timeline-toast';
    toast.className = 'appt-toast';
    document.body.appendChild(toast);
  }

  const iconSvg = type === 'success'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon success"><polyline points="20 6 9 17 4 12"></polyline></svg>`
    : type === 'warning'
    ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon warning"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    : `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="appt-toast-icon info"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;

  toast.innerHTML = `${iconSvg}<span>${message}</span>`;
  toast.className = `appt-toast ${type} show`;

  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}
