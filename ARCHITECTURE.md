# SMART DOCTOR CONNECT — MEDINEXUS
## Master Frontend System Architecture Specification
**Document Version:** 1.0.0  
**Status:** ARCHITECTURAL BASELINE (PHASE 1)  
**Target Platform:** Pure Frontend Web Application (Vanilla HTML5, CSS3, ES6+ JavaScript)  
**Single Source of Truth:** `MEDINEXUS_PRD.pdf` (Version 1.0, August 2026)

---

## 1. Executive Summary & Technology Constraints

### 1.1 Project Objective
**SMART DOCTOR CONNECT — Medinexus** is an AI-powered healthcare connection and management platform built to bridge patients and healthcare providers through a cutting-edge, visually stunning, and interactive digital experience. Rather than mimicking a conventional hospital portal or simple academic CRUD project, Medinexus is architected to exhibit the polish, responsiveness, and refined aesthetics of a high-growth AI health-tech startup.

### 1.2 Strict Technology Constraints
To ensure universal portability, high performance, and compliance with the PRD specification, the platform is strictly engineered as a **frontend-only** application:
- **Core Languages:** Semantic HTML5, Modern Modular CSS3, Vanilla ES6+ JavaScript.
- **Styling Architecture:** CSS Variables (design tokens), Flexbox, CSS Grid, Glassmorphism, CSS Keyframe Animations, Transitions.
- **Visuals & Data Graphics:** Native inline SVG, HTML5 Canvas API (for health metric waveforms and data charts).
- **Data & State Persistence:** Browser `localStorage` and structured JavaScript mock databases (`js/mock-data.js`).
- **Typography:** Google Fonts (`Space Grotesk` for headings, `Inter` for interface and body copy, `Poppins` as fallback/alternative).
- **Explicit Exclusions:**
  - **No** React, Next.js, Vue, Angular, Svelte, or any other SPA framework.
  - **No** CSS frameworks (Bootstrap, Tailwind CSS, Material UI, Bulma, Foundation).
  - **No** jQuery or legacy DOM utility libraries.
  - **No** Node.js runtime backend, Express, PHP, Python (Django/Flask), Ruby, or Go server backends.
  - **No** SQL/NoSQL databases or external cloud databases.
  - **No** external charting libraries (e.g., Chart.js, D3.js, Recharts, ApexCharts) — visualizations are custom SVG/Canvas/CSS.

---

## 2. Master Project File Structure

The project employs a clear separation of concerns across HTML entrypoints, modular style sheets, encapsulated JavaScript domains, and static asset buckets:

```
MEDINEXUS/
│
├── MEDINEXUS_PRD.pdf              # Single Source of Truth PRD Specification
├── ARCHITECTURE.md                 # Master Frontend System Architecture (This Document)
├── PRD-CHECKLIST.md               # Complete Requirements Traceability Matrix
├── README.md                      # Project Overview & Execution Instructions
│
├── index.html                     # Public Platform Landing Page & Value Showcase
├── login.html                     # Unified Role-Based Authentication & Demo Portal
│
├── patient-dashboard.html         # Patient Central Dashboard & Health Vitals
├── ai-assistant.html              # AI Healthcare Assistant & Interactive Triage Chat
├── doctors.html                   # Doctor Discovery, Directory & Multi-filter Engine
├── doctor-profile.html            # Doctor Public/Patient Detail Profile & Booking Gateway
├── appointments.html              # Patient Multi-step Appointment Booking Wizard
├── appointment-details.html       # Individual Appointment Status & Telehealth Gateway
├── health-timeline.html           # Longitudinal Chronological Patient Health Journey
├── prescriptions.html             # Patient Digital Prescription Wallet & Print View
├── lab-reports.html               # Patient Diagnostic Reports & Metric Visualizations
├── telemedicine.html              # Simulated Live Video/Audio Teleconsultation Suite
├── notifications.html             # Patient Notification Center & Alert Feeds
├── patient-profile.html           # Patient Personal, Medical & Preference Profile
│
├── doctor-dashboard.html          # Doctor Clinical Command Center & Practice Metrics
├── doctor-appointments.html       # Doctor Clinical Schedule & Triage Management
├── doctor-patients.html           # Doctor Patient Directory & Health Record Roster
├── patient-details.html           # Doctor In-depth Clinical View of a Patient Record
├── doctor-consultation.html       # Doctor Live Consultation, Clinical Notes & Diagnosis
├── doctor-prescriptions.html      # Doctor Prescription Generator & Active Rx Management
├── doctor-lab-reports.html        # Doctor Lab Order Desk & Diagnostic Review Panel
├── doctor-availability.html       # Doctor Weekly Slot & Operating Hours Scheduler
├── doctor-analytics.html          # Practice Analytics, Appointment Rates & Clinical Trends
├── doctor-notifications.html      # Doctor Clinical Notifications & Emergency Alerts
│
├── css/
│   ├── variables.css              # Color tokens, glassmorphism filters, font definitions
│   ├── reset.css                  # Modern browser normalization & box-sizing reset
│   ├── typography.css             # Fluid font scales, line heights, font family bindings
│   ├── global.css                 # Base layout, scrollbars, background canvas, ambient glow
│   ├── components.css             # Buttons, badges, tabs, pills, status tags, loaders
│   ├── navbar.css                 # Sticky glassmorphic navigation bars (Public, Patient, Doctor)
│   ├── sidebar.css                # Collapsible portal sidebar navigation & mobile drawer
│   ├── cards.css                  # Glass cards, stat widgets, metric meters, elevated surfaces
│   ├── forms.css                  # Floating inputs, selects, toggle switches, search bars
│   ├── modals.css                 # Reusable modal overlays, dialogs, backdrop blurs
│   ├── toast.css                  # Toast container, toast alert types, entry/exit animations
│   ├── animations.css             # Ambient pulses, heartbeat ECG, glowing orbs, keyframes
│   ├── responsive.css             # Breakpoint overrides (1200px, 992px, 768px, 576px)
│   ├── style.css                  # Central CSS importer & master stylesheet bundle
│   └── pages/
│       ├── landing.css            # Landing page hero visual, floating cards, trust grid
│       ├── login.css              # Split-screen futuristic login interface & role selector
│       ├── patient.css            # Patient portal specific layouts, timeline, vitals cards
│       └── doctor.css             # Doctor portal specific layouts, clinical notes, charts
│
├── js/
│   ├── app.js                     # Global bootstrap, route guardian, common event bus
│   ├── auth.js                    # Demo authentication manager & session role controller
│   ├── navigation.js              # Active menu resolver, mobile drawer toggle, breadcrumbs
│   ├── storage.js                 # Centralized LocalStorage API with JSON serialization
│   ├── mock-data.js               # Comprehensive realistic mock database (8+ Doctors, 6+ Patients, etc.)
│   ├── ui.js                      # DOM helpers, formatters (currency, dates), skeleton rendering
│   ├── modal.js                   # Universal accessible modal controller (open/close/trapping)
│   ├── toast.js                   # Universal notification toast dispatcher
│   ├── theme.js                   # Dark/Light theme coordinator & persistence
│   │
│   ├── patient/
│   │   ├── dashboard.js           # Patient dashboard vitals rendering & quick action handlers
│   │   ├── ai-assistant.js        # AI triage chatbot simulation & recommendation engine
│   │   ├── doctors.js             # Doctor search, specialty filtering, sorting, match score
│   │   ├── appointments.js        # Multi-step booking wizard logic & slot selection
│   │   ├── timeline.js            # Interactive vertical health timeline builder
│   │   ├── prescriptions.js       # Prescription rendering, PDF download/print triggers
│   │   ├── lab-reports.js         # Lab report list, status filters, SVG mini-graphs
│   │   ├── telemedicine.js        # WebRTC mock interface, media controls, in-call chat
│   │   └── profile.js             # Patient profile form binding, avatar preview, storage update
│   │
│   └── doctor/
│       ├── dashboard.js           # Doctor dashboard stats, today's schedule, quick actions
│       ├── appointments.js        # Appointment queue, status transitions (Approve/Reject)
│       ├── patients.js            # Patient roster search, filter by condition/age, record view
│       ├── consultation.js        # Clinical consultation notes, observations, prescription bridge
│       ├── prescriptions.js       # Digital prescription composer, drug lookup, test orders
│       ├── lab-reports.js         # Doctor diagnostic overview, patient test history review
│       ├── availability.js        # Weekly shift scheduler, time slot toggle manager
│       ├── analytics.js           # Custom SVG/Canvas practice charts & trend indicators
│       └── profile.js             # Doctor professional credentials editor, rates, bio
│
└── assets/
    ├── images/                    # Doctor portraits, patient avatars, health badges
    ├── icons/                     # Inline SVG sprite/icons (stethoscope, calendar, pills, etc.)
    └── illustrations/             # High-tech medical hero graphics, empty state vectors
```

---

## 3. Page Inventory & Comprehensive Page Responsibility Map

Each of the 23 HTML pages has an unambiguous purpose, assigned role permissions, defined UI components, and discrete data dependencies:

### 3.1 Public & Authentication Pages (2 Pages)

| Page | Route | User Role | Purpose | Main UI Sections | JavaScript Modules | Storage & Mock Data | Links To | Reused Components |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Landing Page** | `index.html` | Public | Brand introduction, AI feature highlight, trust statistics, doctor teaser | Sticky Glass Navbar, Hero (Floating cards, ECG line, animated orb), Trust Stats, How It Works (5 steps), Feature Cards, Doctor Spotlight, Footer | `app.js`, `navigation.js`, `theme.js` | Reads doctor count & ratings from `mock-data.js` | `login.html`, `doctors.html`, `ai-assistant.html` | Navbar, Footer, Glass Cards, Buttons, Status Badges |
| **Login / Auth** | `login.html` | Public / Guest | Demo authentication gateway with role selection and credentials helper | Split-screen layout (Brand graphic left, Login panel right), Role Selector (Patient vs Doctor), Credentials Form, Quick Demo Account Badges, Password recovery teaser | `auth.js`, `toast.js`, `theme.js` | Writes `userRole`, `currentUser`, `isAuthenticated` to `localStorage` | `patient-dashboard.html`, `doctor-dashboard.html`, `index.html` | Split Card, Form Controls, Buttons, Toast System, Badges |

---

### 3.2 Patient Portal Pages (11 Pages)

| Page | Route | User Role | Purpose | Main UI Sections | JavaScript Modules | Storage & Mock Data | Links To | Reused Components |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Patient Dashboard** | `patient-dashboard.html` | Patient | Overview of health status, next appointment, AI insights, quick actions | Header with greeting, Upcoming Appointment Card, AI Insight Banner, Health Vitals (Heart rate, SpO2, Temp), Quick Action Grid, Recent Activity List | `app.js`, `auth.js`, `navigation.js`, `patient/dashboard.js`, `toast.js` | Reads `patients[0]`, `appointments`, `healthMetrics` from `localStorage` / `mock-data.js` | `ai-assistant.html`, `doctors.html`, `appointments.html`, `prescriptions.html`, `lab-reports.html` | Sidebar, Topbar, Metric Cards, Status Badges, Action Buttons |
| **AI Assistant** | `ai-assistant.html` | Patient | Guided conversational healthcare triage & doctor matching recommendations | Chat Header with AI status, Conversation Stream, Quick Suggestion Chips (General, Skin, Dental, Heart, Child), Medical Disclaimer, Care Guidance Card (Routine, Priority, Urgent) | `app.js`, `auth.js`, `patient/ai-assistant.js` | Reads conversation scripts; stores triage results to `localStorage` | `doctors.html`, `appointments.html` | Sidebar, Chat Bubble, Chips, Guidance Card, Disclaimer Banner |
| **Doctor Discovery** | `doctors.html` | Patient | Search and filter healthcare specialists with match score indicators | Search Bar, Specialty Filter Pills, Filter Drawer (Experience, Rating, Consultation Type, Availability), AI Recommended Doctor Spotlight, Doctor Cards Grid | `app.js`, `auth.js`, `patient/doctors.js` | Reads `doctors` list; stores selected filter state | `doctor-profile.html`, `appointments.html` | Doctor Card, Rating Stars, Filter Pills, Search Input, Skeleton Loader |
| **Doctor Profile** | `doctor-profile.html` | Patient / Public | Comprehensive doctor credentials, reviews, availability, and booking CTA | Doctor Header (Avatar, Badges, Fee, Rating), About & Bio, Qualifications & Experience, Languages, Patient Reviews, Booking Drawer/Modal CTA | `app.js`, `auth.js`, `modal.js`, `toast.js` | Reads doctor ID from URL query `?id=`; reads reviews & availability | `appointments.html`, `telemedicine.html`, `doctors.html` | Stat Cards, Review Cards, Booking CTA Bar, Modal Dialog |
| **Appointment Booking** | `appointments.html` | Patient | 5-step booking wizard for scheduling clinic or telehealth visits | Stepper (01 Care → 02 Doctor → 03 Date → 04 Time → 05 Confirm), Calendar Date Picker, Slot Selector, Visit Type Toggle, Summary Card, Confirmation Modal | `app.js`, `auth.js`, `patient/appointments.js`, `modal.js`, `toast.js` | Reads `doctors`; creates new appointment object in `localStorage` (`userAppointments`) | `appointment-details.html`, `patient-dashboard.html`, `health-timeline.html` | Wizard Stepper, Calendar Grid, Time Slot Chips, Confirmation Modal |
| **Appointment Details** | `appointment-details.html` | Patient | View scheduled consultation info, preparatory instructions, reschedule | Appointment Header, Doctor Card, Time/Date Card, Consultation Mode (Video/In-person), Reschedule/Cancel Buttons, Telehealth Join Button | `app.js`, `auth.js`, `modal.js`, `toast.js` | Reads appointment ID from query; updates appointment status in `localStorage` | `telemedicine.html`, `appointments.html`, `patient-dashboard.html` | Detail Cards, Action Buttons, Cancellation Modal, Badges |
| **Health Timeline** | `health-timeline.html` | Patient | Longitudinal chronological history of patient care encounters | Timeline Header with filter by year/category, Vertical Timeline Trail, Event Nodes (Consultations, Prescriptions, Lab Reports, Vitals check), Event Summary Flyout | `app.js`, `auth.js`, `patient/timeline.js` | Reads aggregated timeline events from `localStorage` | `prescriptions.html`, `lab-reports.html`, `telemedicine.html` | Timeline Node, Date Badges, Event Cards, Filter Dropdown |
| **Prescriptions** | `prescriptions.html` | Patient | Repository of digital prescriptions issued by attending doctors | Search Rx, Active Medications vs Past Prescriptions Tabs, Prescription Card (Doctor, Date, Medicines, Dosage, Instructions), Print/Download Triggers | `app.js`, `auth.js`, `patient/prescriptions.js`, `modal.js`, `toast.js` | Reads `prescriptions` from `localStorage` | `patient-dashboard.html`, `health-timeline.html` | Rx Cards, Medicine Dosage Table, Print Modal, Tabs |
| **Lab Reports** | `lab-reports.html` | Patient | Diagnostic laboratory results, abnormal flag indicators, SVG mini-graphs | Diagnostic Test Filter (Blood, Thyroid, Vitamin, Lipids), Report List with Status (Normal, Elevated, Pending), Graph View (SVG trendline), Download Report | `app.js`, `auth.js`, `patient/lab-reports.js`, `modal.js` | Reads `labReports` from `localStorage` | `health-timeline.html`, `patient-dashboard.html` | Test Result Cards, SVG Waveform/Graph, Status Flags, Modal |
| **Telemedicine** | `telemedicine.html` | Patient / Doctor | High-tech simulated audio/video teleconsultation room | Doctor/Patient Video Feed Area, Call Status Indicator, Call Controls (Mute, Camera, Screen Share, End Call), Side Information Panel, Live Consultation Chat | `app.js`, `auth.js`, `patient/telemedicine.js`, `toast.js` | Reads active appointment ID; logs consultation duration to `localStorage` | `patient-dashboard.html`, `prescriptions.html` | Video Frame, Control Dock, Chat Window, Info Sidebar |
| **Notifications** | `notifications.html` | Patient | Centralized notification list for appointments, prescriptions, reminders | Notifications Filter (All, Unread, System), Notification Cards (Type icon, Timestamp, Message, Action link), Mark All As Read Button | `app.js`, `auth.js`, `storage.js`, `toast.js` | Reads and writes `patientNotifications` in `localStorage` | `patient-dashboard.html`, `appointments.html` | Notification Card, Unread Badge, Action Link, Filter Tabs |
| **Patient Profile** | `patient-profile.html` | Patient | Patient demographic, emergency contacts, medical history, preferences | Profile Header (Avatar upload preview), Personal Info Form, Emergency Contacts Form, Medical History & Allergies, Notification & Theme Settings, Save Button | `app.js`, `auth.js`, `patient/profile.js`, `toast.js` | Reads and updates `patientProfile` in `localStorage` | `patient-dashboard.html` | Form Layout, Toggle Switches, Avatar Picker, Toast Feedback |

---

### 3.3 Doctor Portal Pages (10 Pages)

| Page | Route | User Role | Purpose | Main UI Sections | JavaScript Modules | Storage & Mock Data | Links To | Reused Components |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Doctor Dashboard** | `doctor-dashboard.html` | Doctor | Clinical overview of daily workload, patient requests, practice metrics | Greeting with Dr. name, Stat Cards (Today's Appts, Completed, Pending, Follow-ups), Today's Schedule Timeline, Recent Patient Roster, AI Clinical Insights | `app.js`, `auth.js`, `navigation.js`, `doctor/dashboard.js`, `toast.js` | Reads `doctorDashboardStats`, `appointments` for logged-in doctor | `doctor-appointments.html`, `doctor-patients.html`, `doctor-consultation.html`, `doctor-analytics.html` | Sidebar, Topbar, Metric Stat Cards, Timeline List, Action Pills |
| **Doctor Appointments** | `doctor-appointments.html` | Doctor | Comprehensive appointment management with status filtering & triage | Filter Tabs (All, Pending, Confirmed, Completed, Cancelled), Appointment Table / Cards, Action Buttons (Approve, Reject, Start Consultation, View Patient) | `app.js`, `auth.js`, `doctor/appointments.js`, `modal.js`, `toast.js` | Updates appointment statuses in `localStorage` (`doctorAppointments`) | `patient-details.html`, `doctor-consultation.html` | Filter Tabs, Clinical Action Table, Status Badges, Confirm Modals |
| **Doctor Patients** | `doctor-patients.html` | Doctor | Master patient roster under doctor's care with quick medical snapshot | Patient Search, Filter by Age/Condition, Patient Cards (Name, Age, Last Visit, Next Appt, Status), Direct Link to Full Patient Clinical File | `app.js`, `auth.js`, `doctor/patients.js` | Reads `doctorPatients` list from `localStorage` | `patient-details.html`, `doctor-consultation.html` | Patient Cards, Search Field, Status Indicator, Pagination/Load More |
| **Patient Details** | `patient-details.html` | Doctor | In-depth patient clinical dossier: medical history, consultations, labs | Patient Header (Vitals, Allergies, Blood Group), Appointment History Tab, Previous Consultations Tab, Active Prescriptions Tab, Lab Reports History Tab | `app.js`, `auth.js`, `doctor/patients.js`, `modal.js` | Reads patient ID from URL `?id=`; aggregates past visits from `mock-data.js` | `doctor-consultation.html`, `doctor-prescriptions.html`, `doctor-patients.html` | Dossier Header, Nav Tabs, Historical Cards, Medical Alert Badges |
| **Doctor Consultation** | `doctor-consultation.html` | Doctor | Clinical workspace for conducting patient exams, documenting notes & Rx | Patient Snapshot Bar, Clinical Notes (Chief complaint, Symptoms, Vitals, Observations), Diagnosis Field, Follow-up Date Selector, Prescription Bridge | `app.js`, `auth.js`, `doctor/consultation.js`, `toast.js` | Saves completed consultation record to `localStorage` | `doctor-prescriptions.html`, `doctor-dashboard.html`, `patient-details.html` | Two-column Clinical Editor, Form Groups, Vitals Bar, Action Buttons |
| **Doctor Prescriptions** | `doctor-prescriptions.html` | Doctor | Prescription creator and registry for active patient medications | Rx Generator Form (Drug Name, Dosage, Frequency, Duration, Instructions), Lab Recommendation Selector, Prescription Preview Sheet, Generate Rx CTA | `app.js`, `auth.js`, `doctor/prescriptions.js`, `modal.js`, `toast.js` | Adds new prescription to `localStorage` (`prescriptions`) | `doctor-consultation.html`, `doctor-dashboard.html` | Dynamic Form Repeater, Rx Preview Card, Modal Sheet, Toast |
| **Doctor Lab Reports** | `doctor-lab-reports.html` | Doctor | Order diagnostic investigations and review patient test outcome status | Search Lab Orders, Status Filter (Ordered, In-Progress, Reviewed), Patient Test Review Cards, Result Value Preview, Critical Value Flags, Order Lab CTA | `app.js`, `auth.js`, `doctor/lab-reports.js`, `modal.js`, `toast.js` | Updates lab report review status in `localStorage` | `patient-details.html`, `doctor-consultation.html` | Diagnostic Cards, Abnormal Value Tags, Preview Modal, Order Button |
| **Doctor Availability** | `doctor-availability.html` | Doctor | Configure practice hours, operating days, and telemedicine slot matrix | Day Selection Tabs (Mon–Sat), Time Slot Grid (09:00, 10:00, 11:00, 14:00, 15:00, 16:00), Toggle Switches (Active/Inactive), Break Times, Save Schedule CTA | `app.js`, `auth.js`, `doctor/availability.js`, `toast.js` | Writes doctor schedule preferences to `localStorage` (`doctorSchedule`) | `doctor-dashboard.html` | Schedule Matrix, Switch Toggles, Save CTA, Toast Notification |
| **Doctor Analytics** | `doctor-analytics.html` | Doctor | Visual practice intelligence: patient throughput, booking trends | KPI Stat Cards (Total Appointments, Unique Patients, Completed Visits, Follow-up Ratio), Weekly Volume Chart (Canvas/SVG), Monthly Consultation Chart, Status Pie | `app.js`, `auth.js`, `doctor/analytics.js` | Aggregates appointment metrics from `mock-data.js` & `localStorage` | `doctor-dashboard.html` | KPI Cards, Canvas/SVG Line Chart, SVG Bar Chart, SVG Donut Chart |
| **Doctor Notifications** | `doctor-notifications.html` | Doctor | Clinical alerts: new appointment requests, emergency labs, patient messages | Filter Tabs (All, Urgents, Requests), Clinical Alert Feed (New booking, Uploaded lab, Pre-consultation alert), Quick Approve/Dismiss Actions | `app.js`, `auth.js`, `toast.js` | Reads and writes `doctorNotifications` in `localStorage` | `doctor-appointments.html`, `doctor-dashboard.html` | Notification Feed, Quick Action Buttons, Badge Counters |

*Note on Doctor Profile:* The doctor profile is accessible by patients for booking information via `doctor-profile.html` (with dynamic read-only patient view), and by doctors for editing profile credentials via `doctor-profile.html?mode=edit` (or role-detected editor panel).

---

## 4. Shared Component Architecture (Pure Vanilla JS)

Without using React or Vue, UI components must remain consistent, accessible, and maintainable. We adopt a **Three-Pillar Vanilla Component Architecture**:

```
┌─────────────────────────────────────────────────────────────┐
│ 1. CSS Utility & Component Classes (css/components.css)     │
│    Standardized DOM classes (.btn, .card, .badge, etc.)     │
├─────────────────────────────────────────────────────────────┤
│ 2. Reusable HTML Templates & Snippets                       │
│    Predictable semantic markup structure for every widget   │
├─────────────────────────────────────────────────────────────┤
│ 3. Vanilla JS Component Engines (js/ui.js, modal.js, etc.)  │
│    Data-driven DOM rendering functions & event delegations  │
└─────────────────────────────────────────────────────────────┘
```

### 4.1 Component Catalog

1. **Navigation Components:**
   - **Public Navbar (`.navbar-public`):** Sticky, glassmorphic (`backdrop-filter: blur(20px)`), logo, desktop links, login/get-started CTAs, mobile hamburger toggle.
   - **Portal Sidebar (`.portal-sidebar`):** Dedicated navigation rail for Patient and Doctor portals, collapsible on tablet, sliding drawer on mobile, active route highlight, badge counts.
   - **Portal Topbar (`.portal-topbar`):** Greeting, breadcrumbs, search input, notification bell with unread counter, user profile pill, theme toggle.
   - **Footer (`.site-footer`):** Multi-column footer on public pages, copyright, compliance disclaimer.

2. **Card Systems:**
   - **Glass Card (`.card-glass`):** Base container with `background: rgba(255,255,255,0.06)`, `border: 1px solid rgba(255,255,255,0.1)`, rounded corners (`16px`), subtle inner shadow.
   - **Metric / Stat Card (`.card-stat`):** KPI number, delta percentage, icon container, micro trend line.
   - **Doctor Card (`.card-doctor`):** Doctor portrait, name, specialty badge, years of experience, rating stars, next available slot, match percentage chip, booking action buttons.
   - **Appointment Card (`.card-appointment`):** Patient/doctor info, consultation type badge (Video/In-person), date & time, status pill, actionable controls.
   - **Health Metric Card (`.card-health-vital`):** Real-time vital indicator (Heart Rate, SpO2, Temp), pulsating icon, SVG sparkline or progress ring.

3. **Form & Input Elements:**
   - **Form Group (`.form-group`):** Label with required indicator, styled input with focus glow (`#4F8CFF`), helper text, error message placeholder.
   - **Search Input (`.input-search`):** Embedded SVG magnifying glass, clear button, real-time input listener.
   - **Custom Select (`.select-custom`):** Styled dropdown with chevron SVG, options container.
   - **Switch Toggle (`.switch-toggle`):** Accessible toggle checkbox styled as iOS-style smooth pill with state animation.

4. **Dialogs & Overlay Systems:**
   - **Modal System (`js/modal.js`):** Backdrop overlay with blur, centered glass modal dialog, header, body, footer actions, accessible keyboard `Escape` closing and focus trapping.
   - **Toast Notifications (`js/toast.js`):** Top-right fixed container, toast cards with progress bar, icons (Success, Warning, Danger, Info), auto-dismiss (4000ms), manual close.

5. **Visual State Indicators:**
   - **Skeleton Loader (`.skeleton`):** Shimmer animation over placeholder shapes (text line, avatar circle, card box) for smooth perceived performance.
   - **Empty State (`.empty-state`):** Clean SVG illustration, title, descriptive message, call-to-action button.
   - **Error State (`.error-state`):** Subtle danger banner or card with retry button.
   - **Status Badges (`.badge-success`, `.badge-warning`, `.badge-danger`, `.badge-info`): Rounded tags with semi-transparent background and neon glow.

6. **Interactive Controls:**
   - **Tabs (`.tab-group`):** Accessible tab list, active underline indicator, panel switcher.
   - **Stepper Wizard (`.stepper-wizard`):** Numbered sequence with connectors, completed checkmark states, active step highlight.
   - **Health Visualizers (`js/ui.js`):**
     - Circular progress SVG (Health Score / SpO2).
     - Animated heartbeat ECG waveform (HTML5 Canvas).
     - Sparkline mini-charts (Inline SVG `polyline`).

### 4.2 Dynamic Rendering Pattern
When rendering repeated dynamic data (e.g. doctor cards, appointments):
```javascript
// Pattern: Pure template literal generation with data-binding
export function renderDoctorCard(doctor) {
  return `
    <article class="card-glass card-doctor" data-doctor-id="${doctor.id}">
      <div class="doctor-card-header">
        <img src="${doctor.avatar}" alt="${doctor.name}" class="doctor-avatar" loading="lazy">
        <span class="match-badge">${doctor.matchScore}% MATCH</span>
      </div>
      <div class="doctor-card-body">
        <h3 class="doctor-name">${doctor.name}</h3>
        <p class="doctor-specialty">${doctor.specialty}</p>
        <div class="doctor-meta">
          <span>${doctor.experienceYears} Years Exp</span>
          <span class="doctor-rating">★ ${doctor.rating.toFixed(1)}</span>
        </div>
        <p class="doctor-slot">Available Today: <strong>${doctor.nextSlot}</strong></p>
      </div>
      <div class="doctor-card-actions">
        <a href="doctor-profile.html?id=${doctor.id}" class="btn btn-secondary btn-sm">View Profile</a>
        <a href="appointments.html?doctorId=${doctor.id}" class="btn btn-primary btn-sm">Book Appointment</a>
      </div>
    </article>
  `;
}
```

---

## 5. Mock Data Architecture & Entity Relationships

The data layer is housed in `js/mock-data.js`. All records use realistic clinical details, believable medical bios, authentic names, and complete timestamps.

### 5.1 Entity Relational Diagram (Mermaid)

```mermaid
erDiagram
    PATIENT ||--o{ APPOINTMENT : books
    DOCTOR ||--o{ APPOINTMENT : conducts
    PATIENT ||--o{ PRESCRIPTION : receives
    DOCTOR ||--o{ PRESCRIPTION : issues
    PATIENT ||--o{ LAB_REPORT : undergoes
    DOCTOR ||--o{ LAB_REPORT : reviews
    PATIENT ||--o{ NOTIFICATION : receives
    DOCTOR ||--o{ NOTIFICATION : receives
    PATIENT ||--o{ HEALTH_TIMELINE : aggregates
    DOCTOR ||--|| DOCTOR_AVAILABILITY : configures

    PATIENT {
        string id PK
        string name
        string email
        string phone
        string dob
        string bloodGroup
        string emergencyContact
        object vitals
        string[] allergies
    }

    DOCTOR {
        string id PK
        string name
        string specialty
        string qualifications
        number experienceYears
        number rating
        number reviewCount
        string[] languages
        number consultationFee
        string nextAvailableSlot
        string bio
        number matchScore
    }

    APPOINTMENT {
        string id PK
        string patientId FK
        string doctorId FK
        string careCategory
        string date
        string time
        string type
        string status
        string symptoms
    }

    PRESCRIPTION {
        string id PK
        string appointmentId FK
        string patientId FK
        string doctorId FK
        string date
        array medicines
        string[] recommendedTests
        string instructions
    }

    LAB_REPORT {
        string id PK
        string patientId FK
        string testName
        string category
        string date
        string status
        object results
        string doctorNotes
    }

    NOTIFICATION {
        string id PK
        string recipientId FK
        string role
        string type
        string title
        string message
        string timestamp
        boolean isRead
        string actionUrl
    }
```

### 5.2 Required Dataset Baselines (as per PRD)
1. **Doctors (At least 8 clinical specialists):**
   - Dr. Sarah Wilson (Cardiology) — Lead Cardiologist, 12 yrs exp, rating 4.9.
   - Dr. Marcus Vance (Neurology) — Cognitive Specialist, 15 yrs exp, rating 4.8.
   - Dr. Elena Rostova (Dermatology) — Clinical Dermatologist, 9 yrs exp, rating 4.9.
   - Dr. James Chen (General Medicine) — Family Physician, 14 yrs exp, rating 4.7.
   - Dr. Priya Sharma (Pediatrics) — Child Health Specialist, 11 yrs exp, rating 4.9.
   - Dr. David Miller (Orthopedics) — Joint & Sports Surgeon, 16 yrs exp, rating 4.8.
   - Dr. Anita Roy (Dentistry) — Cosmetic & General Dentist, 8 yrs exp, rating 4.8.
   - Dr. Robert Thorne (ENT) — Head & Neck Specialist, 13 yrs exp, rating 4.7.
2. **Patients (At least 6 demo records):**
   - Alex Morgan (Primary demo patient, ID: `pat_001`, Age 32, Male, Allergies: Penicillin).
   - Samantha Reed (ID: `pat_002`, Age 28, Female, Migraine tracking).
   - Gregory House (ID: `pat_003`, Age 54, Male, Hypertension).
   - Maya Lin (ID: `pat_004`, Age 41, Female, Routine Wellness).
   - Ethan Brown (ID: `pat_005`, Age 19, Male, Sports injury follow-up).
   - Clara Oswald (ID: `pat_006`, Age 36, Female, Dermatology consultation).
3. **Appointments (At least 12 appointments):**
   - Spanning status states: `Pending`, `Confirmed`, `Completed`, `Cancelled`.
   - Balanced between in-person clinic visits and telemedicine video calls.
4. **Prescriptions (At least 8 detailed records):**
   - Specific medication names (e.g., Atorvastatin 20mg, Amoxicillin 500mg, Cetirizine 10mg, Metformin 500mg).
   - Structured dosage, frequency, course duration, and physician instructions.
5. **Lab Reports (At least 8 diagnostic tests):**
   - Comprehensive Metabolic Panel (Blood Test), Thyroid Profile (TSH, T3, T4), Vitamin D & B12 Panel, Lipid Panel, HbA1c, Complete Blood Count.
   - Includes baseline reference ranges and status (`Normal`, `Elevated`, `Attention Required`).
6. **Notifications (At least 10 items):**
   - Appointment confirmation, lab result readiness, prescription uploaded, AI follow-up check-in, schedule reminders.

---

## 6. LocalStorage Architecture & State Management

All client-side persistence is managed via `js/storage.js` with structured keys and fallback to default seed data:

### 6.1 Key Registry & Schema

| Key Name | Type | Purpose | Initial / Fallback Value |
| :--- | :--- | :--- | :--- |
| `medinexus_auth` | `Object` | Active session token, logged-in status, timestamps | `{ isAuthenticated: false, role: null, userId: null }` |
| `medinexus_userRole` | `String` | Quick role checker (`'patient'`, `'doctor'`, or `null`) | `null` |
| `medinexus_currentUser` | `Object` | Serialized profile of the currently authenticated persona | `{ id: '', name: '', email: '', role: '' }` |
| `medinexus_patients` | `Array<Object>` | Patient records database with local mutations | Default 6 patients from `mock-data.js` |
| `medinexus_doctors` | `Array<Object>` | Doctor records database and ratings | Default 8 doctors from `mock-data.js` |
| `medinexus_appointments` | `Array<Object>` | Active, booked, approved, and cancelled appointments | Default 12 appointments from `mock-data.js` |
| `medinexus_prescriptions` | `Array<Object>` | Digital prescription repository | Default 8 prescriptions from `mock-data.js` |
| `medinexus_labReports` | `Array<Object>` | Laboratory tests and diagnostic outcomes | Default 8 lab reports from `mock-data.js` |
| `medinexus_notifications` | `Array<Object>` | Patient & doctor notifications and read receipts | Default 10 notifications from `mock-data.js` |
| `medinexus_doctorAvailability` | `Object` | Doctor weekly operating hours and slot matrix | Preset weekly grid (Mon-Sat 09:00-16:00) |
| `medinexus_theme` | `String` | UI appearance preference (`'dark'` or `'light'`) | `'dark'` |
| `medinexus_aiConversation` | `Array<Object>` | Current patient AI assistant chat session history | Default welcome message sequence |

### 6.2 Data Lifecycle & Mutation Flow
1. **Bootstrap Initialization:** If `localStorage.getItem('medinexus_initialized')` is absent, `storage.js` seeds default fixtures from `mock-data.js` and sets the initialized flag.
2. **Atomic Writes:** All state changes (booking an appointment, marking notifications as read, toggling availability) update `localStorage` synchronously.
3. **Cross-Tab Synchronization:** A `window.addEventListener('storage', ...)` listener ensures updates made in one tab reflect across active windows.

---

## 7. Frontend Authentication & Role-Based Access Simulation

While this is a frontend prototype without server-side validation, authentication must provide a convincing, bug-free, role-guarded experience.

### 7.1 Credentials & Demo Accounts
The login interface (`login.html`) provides interactive quick-fill badges:
- **Patient Demo Account:**
  - Email: `patient@medinexus.demo`
  - Password: `patient123`
  - Target Route: `patient-dashboard.html`
- **Doctor Demo Account:**
  - Email: `doctor@medinexus.demo`
  - Password: `doctor123`
  - Target Route: `doctor-dashboard.html`

### 7.2 Authentication Flow Sequence

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Login as login.html
    participant Auth as js/auth.js
    participant Storage as localStorage
    participant Dashboard as Portal Dashboard

    User->>Login: Selects Account Type (Patient / Doctor)
    User->>Login: Enters credentials or clicks Quick Demo badge
    User->>Login: Clicks "Sign In to Medinexus"
    Login->>Auth: authenticate(email, password, role)
    alt Valid Credentials
        Auth->>Storage: setItem("medinexus_auth", sessionData)
        Auth->>Storage: setItem("medinexus_userRole", role)
        Auth->>Storage: setItem("medinexus_currentUser", userData)
        Auth-->>Login: { success: true, redirectUrl }
        Login->>Dashboard: window.location.href = redirectUrl
    else Invalid Credentials
        Auth-->>Login: { success: false, error: "Invalid credentials" }
        Login-->>User: Displays error toast notification
    end
```

### 7.3 Route Guardian Logic (`js/auth.js`)
On every protected portal page, an inline bootstrap check runs before DOM rendering:
```javascript
export function guardRoute(allowedRole) {
  const auth = getStoredAuth();
  if (!auth.isAuthenticated) {
    window.location.href = `login.html?redirect=${encodeURIComponent(window.location.pathname)}`;
    return false;
  }
  if (allowedRole && auth.role !== allowedRole) {
    // Prevent unauthorized cross-role access (e.g. patient loading doctor dashboard)
    window.location.href = auth.role === 'doctor' ? 'doctor-dashboard.html' : 'patient-dashboard.html';
    return false;
  }
  return true;
}
```

---

## 8. Global Navigation Architecture & User Journeys

### 8.1 Complete Navigation Map

```mermaid
graph TD
    Landing[index.html - Public Landing] --> Login[login.html - Role Login]
    Landing --> DoctorsPublic[doctors.html - Public Directory]
    Landing --> AIAssistant[ai-assistant.html - AI Triage]

    Login -->|Patient Auth| PatientDash[patient-dashboard.html]
    Login -->|Doctor Auth| DoctorDash[doctor-dashboard.html]

    subgraph Patient Portal
        PatientDash --> AI[ai-assistant.html]
        PatientDash --> DocDiscovery[doctors.html]
        DocDiscovery --> DocProfile[doctor-profile.html]
        DocProfile --> Booking[appointments.html]
        Booking --> ApptConfirm[appointments.html#confirmed]
        ApptConfirm --> ApptDetails[appointment-details.html]
        ApptDetails --> Telehealth[telemedicine.html]
        PatientDash --> Timeline[health-timeline.html]
        PatientDash --> Rx[prescriptions.html]
        PatientDash --> Labs[lab-reports.html]
        PatientDash --> PatNotes[notifications.html]
        PatientDash --> PatProfile[patient-profile.html]
        Timeline --> Rx
        Timeline --> Labs
    end

    subgraph Doctor Portal
        DoctorDash --> DocAppts[doctor-appointments.html]
        DoctorDash --> DocPatients[doctor-patients.html]
        DocPatients --> PatDetails[patient-details.html]
        DocAppts --> PatDetails
        DocAppts --> DocConsult[doctor-consultation.html]
        DocConsult --> DocRx[doctor-prescriptions.html]
        DocConsult --> DocLabs[doctor-lab-reports.html]
        DoctorDash --> DocAvail[doctor-availability.html]
        DoctorDash --> DocAnalytics[doctor-analytics.html]
        DoctorDash --> DocProfileEdit[doctor-profile.html?mode=edit]
        DoctorDash --> DocNotes[doctor-notifications.html]
    end

    PatientDash -->|Logout| Login
    DoctorDash -->|Logout| Login
```

---

## 9. Detailed Patient & Doctor User Flows

### 9.1 Complete Patient Journey (PRD Section 13 & 30)
1. **Landing Discovery:** Patient arrives at `index.html`, reads value proposition, views AI demonstration preview, clicks "Get Started" or "Talk to Medinexus AI".
2. **Authentication:** Lands on `login.html`, selects "Patient", clicks demo login, enters `patient-dashboard.html`.
3. **Dashboard Intake:** Views personal health vitals (Heart rate, SpO2, Temp), checks upcoming appointment status, clicks "Talk to AI" quick action.
4. **AI Triage Consultation:** Opens `ai-assistant.html`, states symptoms (e.g. "I'm having chest discomfort"), receives interactive care guidance triage:
   - Evaluated as `PRIORITY` / `GENERAL CARE`.
   - Safety disclaimer shown ("This is general guidance and does not replace professional medical advice").
   - Recommended Category: "Cardiology" with CTA `[Find Doctors]`.
5. **Doctor Discovery & Matching:** Navigates to `doctors.html`. AI match spotlight displays Dr. Sarah Wilson (94% Match). Patient applies filters for cardiology and availability.
6. **Doctor Evaluation:** Clicks "View Profile" → `doctor-profile.html`. Reads Dr. Wilson's 12 years experience, credentials, fees, and patient reviews.
7. **Appointment Wizard:** Clicks "Book Appointment" → `appointments.html`.
   - Step 1: Care category confirmed (Cardiology).
   - Step 2: Doctor confirmed (Dr. Sarah Wilson).
   - Step 3: Date selected on calendar.
   - Step 4: Time slot chosen (10:30 AM) & consultation mode (Telemedicine Video).
   - Step 5: Summary review & click "Confirm Appointment".
8. **Confirmation & Follow-up:** Animated success modal generates Appointment ID (`#MN-2026-8941`), options to add calendar reminder or proceed to dashboard.
9. **Teleconsultation Encounter:** At appointment time, patient opens `telemedicine.html`, engages in simulated video call, camera/mic toggles, and live text chat.
10. **Health Record Integration:** Doctor issues digital prescription and lab order. Patient opens `prescriptions.html` to review medications, downloads printable Rx, views `lab-reports.html` for tests, and inspects updated `health-timeline.html`.

---

### 9.2 Complete Doctor Journey (PRD Section 15 & 31)
1. **Doctor Authentication:** Doctor logs in via `login.html` (Doctor account) → redirects to `doctor-dashboard.html`.
2. **Clinical Command Center:** Doctor reviews daily load:
   - 18 Today's Appointments (12 Completed, 04 Pending, 02 Follow-ups).
   - Today's schedule timeline and AI clinical summaries.
3. **Appointment Management:** Opens `doctor-appointments.html`, filters by `Pending`, clicks "Approve" on Alex Morgan's consultation request.
4. **Patient Record Review:** Doctor clicks "View Patient" → `patient-details.html` to inspect Alex Morgan's longitudinal medical history, allergy alerts, past lab trends.
5. **Consultation Workspace:** Clicks "Start Consultation" → `doctor-consultation.html`:
   - Enters consultation notes, symptoms, physical examination findings.
   - Records clinical observations and sets 2-week follow-up.
6. **Digital Prescription Generation:** Clicks "Create Prescription" → `doctor-prescriptions.html`:
   - Adds medications (Dosage, Frequency, Duration, Special instructions).
   - Recommends diagnostic tests (Lipid Profile, ECG).
   - Clicks "Generate Prescription" → saved to patient's record.
7. **Availability & Schedule Control:** Doctor navigates to `doctor-availability.html`, toggles available slots for the week, and updates practice hours.
8. **Analytics & Performance Tracking:** Doctor navigates to `doctor-analytics.html` to examine weekly appointment volumes, completed consultation ratios, and patient demographics.

---

## 10. Design System & Visual Specification

Based strictly on PRD Sections 6, 7, and 23, the visual architecture is built upon a **premium, dark futuristic healthcare aesthetic**:

### 10.1 Color Palette & Design Tokens (`css/variables.css`)

```css
:root {
  /* Brand Backgrounds */
  --bg-primary: #07111F;         /* Deep void space navy */
  --bg-secondary: #0D1B2A;       /* Rich slate container background */
  --bg-elevated: #132238;        /* Elevated elements & popovers */

  /* Glassmorphic Surfaces */
  --surface-card: rgba(255, 255, 255, 0.06);
  --surface-card-hover: rgba(255, 255, 255, 0.10);
  --surface-glass-border: rgba(255, 255, 255, 0.10);
  --surface-glass-border-hover: rgba(79, 140, 255, 0.35);
  --glass-blur: blur(20px);

  /* Primary & Accent Spectrum */
  --accent-primary: #4F8CFF;      /* AI Electric Blue */
  --accent-secondary: #7C5CFC;    /* Futuristic Violet Purple */
  --accent-gradient: linear-gradient(135deg, #4F8CFF 0%, #7C5CFC 100%);
  --accent-glow: 0 0 24px rgba(79, 140, 255, 0.35);

  /* Status Colors */
  --status-success: #25D695;      /* Mint Emerald */
  --status-warning: #FFC857;      /* Amber Gold */
  --status-danger: #FF5C7A;       /* Coral Crimson */
  --status-info: #38BDF8;         /* Cyan Pulse */

  /* Typography Colors */
  --text-primary: #F5F7FA;        /* Bright Alabaster White */
  --text-secondary: #94A3B8;      /* Cool Slate Gray */
  --text-muted: #64748B;          /* Deep Muted Navy */

  /* Typography Scale */
  --font-family-heading: 'Space Grotesk', -apple-system, sans-serif;
  --font-family-body: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-family-alt: 'Poppins', sans-serif;

  /* Shadows & Depth */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.25);
  --shadow-md: 0 8px 24px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 16px 48px rgba(0, 0, 0, 0.50);
  --shadow-glow: 0 0 32px rgba(79, 140, 255, 0.25);

  /* Border Radii */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* Transitions */
  --transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-normal: 250ms cubic-bezier(0.4, 0, 0.2, 1);
  --transition-smooth: 400ms cubic-bezier(0.16, 1, 0.3, 1);
}
```

### 10.2 Atmospheric & Motion Effects (`css/animations.css`)
- **Radial Ambient Gradient Blobs:** Fixed pseudo-elements generating luminous blue/purple back-glows.
- **Heartbeat ECG Line:** Continuous CSS stroke-dashoffset animation mimicking a hospital cardiac monitor.
- **Floating Keyframes:** Gentle floating vertical translation (`translateY(-6px)`) for hero visual elements.
- **Pulsing AI Orb:** Multi-layer radial glow animation with breathing scale (`scale(1.04)`).

---

## 11. Responsive Architecture

Based on PRD Section 25, the application is engineered for fluid responsiveness across five device classes:

```
┌─────────────────┬────────────────────────────────────────────────────────┐
│ Breakpoint      │ Responsive Layout Adaptations                          │
├─────────────────┼────────────────────────────────────────────────────────┤
│ Desktop         │ Full sidebar navigation (260px), multi-column grids,   │
│ (≥ 1200px)      │ expanded dashboard widgets, side-by-side hero layout.  │
├─────────────────┼────────────────────────────────────────────────────────┤
│ Laptop          │ Compact sidebar (220px), 3-column doctor grid,         │
│ (992px - 1199px)│ slightly scaled typography, condensed stat cards.      │
├─────────────────┼────────────────────────────────────────────────────────┤
│ Tablet          │ Sidebar collapses into icon rail or off-canvas drawer; │
│ (768px - 991px) │ 2-column card grids; hero elements stack vertically.   │
├─────────────────┼────────────────────────────────────────────────────────┤
│ Mobile          │ Hamburger menu drawer; full-width single column cards; │
│ (576px - 767px) │ tables convert to cards or horizontal scroll containers│
├─────────────────┼────────────────────────────────────────────────────────┤
│ Small Mobile    │ Reduced paddings, stacked action buttons, full-bleed   │
│ (< 576px)       │ modals, touch-friendly tap targets (≥ 44x44px).        │
└─────────────────┴────────────────────────────────────────────────────────┘
```

---

## 12. Accessibility & Standards Compliance (WCAG 2.1 AA)

1. **Semantic Structure:** Every HTML page uses valid `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, and `<footer>` containers.
2. **Keyboard Operability:** All interactive components (custom buttons, tab lists, modal triggers, switches) are reachable via `Tab` and activated via `Enter` or `Space`.
3. **Accessible Dialogs:** Modals implement `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and restore focus to trigger element upon closing.
4. **Color Contrast:** All text tokens meet minimum 4.5:1 contrast ratios against dark surfaces (`#F5F7FA` on `#07111F` provides a 17.5:1 ratio).
5. **Reduced Motion:** Respects user operating system preference via `@media (prefers-reduced-motion: reduce)` by disabling high-frequency pulses and continuous keyframe loops.

---

## 13. Medical Safety Prototype Disclaimer (PRD Section 35)

As a frontend prototype, Medinexus strictly simulates AI healthcare triage:
- **No Diagnostics:** The AI assistant never provides definitive diagnosis or medication prescriptions.
- **Persistent Safety Disclaimer:** Every triage view prominently displays:
  > *"This is general guidance and does not replace professional medical advice. If you are experiencing a medical emergency, please contact your local emergency services immediately."*
- **Categorization Triage Only:** Recommendations are limited to clinical categories (e.g. General Care, Cardiology, Dermatology) and urgency levels (Routine, Priority, Urgent).

---

## 14. JavaScript Module Architecture & Dependency Graph

```mermaid
graph TD
    subgraph Core Layer
        Storage[js/storage.js]
        MockData[js/mock-data.js]
        Auth[js/auth.js]
        UI[js/ui.js]
        Modal[js/modal.js]
        Toast[js/toast.js]
        Theme[js/theme.js]
        Navigation[js/navigation.js]
        App[js/app.js]
    end

    subgraph Patient Modules
        PatDash[js/patient/dashboard.js]
        PatAI[js/patient/ai-assistant.js]
        PatDocs[js/patient/doctors.js]
        PatAppts[js/patient/appointments.js]
        PatTime[js/patient/timeline.js]
        PatRx[js/patient/prescriptions.js]
        PatLabs[js/patient/lab-reports.js]
        PatTele[js/patient/telemedicine.js]
        PatProf[js/patient/profile.js]
    end

    subgraph Doctor Modules
        DocDash[js/doctor/dashboard.js]
        DocAppts[js/doctor/appointments.js]
        DocPats[js/doctor/patients.js]
        DocConsult[js/doctor/consultation.js]
        DocRx[js/doctor/prescriptions.js]
        DocLabs[js/doctor/lab-reports.js]
        DocAvail[js/doctor/availability.js]
        DocAnalytics[js/doctor/analytics.js]
        DocProf[js/doctor/profile.js]
    end

    Storage --> MockData
    Auth --> Storage
    App --> Auth
    App --> Navigation
    App --> Theme

    PatDash --> Storage
    PatDash --> UI
    PatDash --> Toast
    PatAI --> Storage
    PatDocs --> Storage
    PatAppts --> Storage
    PatAppts --> Modal

    DocDash --> Storage
    DocDash --> UI
    DocConsult --> Storage
    DocRx --> Storage
    DocAnalytics --> UI
```

---

## 15. Master Development Order & Phased Execution

To build the complete Medinexus platform systematically without regressions, the implementation follows this 21-stage build sequence:

1. **Phase 1: Project Architecture & Scaffold (CURRENT STAGE)**
   - Complete file tree creation, clean empty required files, master architecture (`ARCHITECTURE.md`), requirement traceability (`PRD-CHECKLIST.md`).
2. **Phase 2: Global CSS & Design System**
   - Implement `variables.css`, `reset.css`, `typography.css`, `global.css`, `components.css`, `cards.css`, `forms.css`, `animations.css`.
3. **Phase 3: Shared Core JavaScript & Framework Utilities**
   - Implement `storage.js`, `mock-data.js`, `auth.js`, `navigation.js`, `modal.js`, `toast.js`, `theme.js`, `ui.js`.
4. **Phase 4: Public Landing Page (`index.html`)**
   - Hero section, animated AI orb, heartbeat canvas, statistics counter, How It Works, Doctor spotlight, Footer.
5. **Phase 5: Unified Authentication & Role Selection (`login.html`)**
   - Split-screen visual layout, Patient/Doctor selector, demo credentials autofill, redirect routing.
6. **Phase 6: Patient Portal Shell & Layout Components**
   - Patient sidebar, topbar, user profile pill, responsive hamburger drawer.
7. **Phase 7: Patient Dashboard (`patient-dashboard.html`)**
   - Health vitals cards, upcoming appointment card, AI insight widget, quick actions.
8. **Phase 8: AI Healthcare Assistant (`ai-assistant.html`)**
   - Contextual chat interface, quick option pills, triage urgency tags, recommendation CTA.
9. **Phase 9: Doctor Discovery & Directory (`doctors.html`, `doctor-profile.html`)**
   - Multi-filter engine, specialty search, match scoring, doctor profile detail view.
10. **Phase 10: Patient Appointment Booking Wizard (`appointments.html`, `appointment-details.html`)**
    - 5-step stepper, interactive calendar date/slot picker, booking confirmation modal.
11. **Phase 11: Longitudinal Health Timeline (`health-timeline.html`)**
    - Chronological vertical timeline, event filters, clinical encounter nodes.
12. **Phase 12: Patient Medical Records (`prescriptions.html`, `lab-reports.html`)**
    - Digital prescription wallet, printable view, lab diagnostic results with SVG trendlines.
13. **Phase 13: Simulated Telemedicine Room (`telemedicine.html`)**
    - Video call mockup, media toggles, active chat panel, consultation timer.
14. **Phase 14: Patient Profile & Notifications (`patient-profile.html`, `notifications.html`)**
    - Profile form with `localStorage` updates, notification feed with read/unread states.
15. **Phase 15: Doctor Portal Shell & Command Dashboard (`doctor-dashboard.html`)**
    - Doctor sidebar, practice stat cards, today's schedule timeline, recent patient queue.
16. **Phase 16: Doctor Appointment & Patient Management (`doctor-appointments.html`, `doctor-patients.html`, `patient-details.html`)**
    - Appointment queue (Approve/Reject), patient directory, detailed patient medical dossier.
17. **Phase 17: Doctor Consultation & Prescription Suite (`doctor-consultation.html`, `doctor-prescriptions.html`)**
    - Clinical consultation form, digital Rx composer, test recommendations.
18. **Phase 18: Doctor Lab Orders & Schedule Availability (`doctor-lab-reports.html`, `doctor-availability.html`)**
    - Diagnostic lab review, weekly schedule slot matrix with interactive switch toggles.
19. **Phase 19: Doctor Practice Analytics (`doctor-analytics.html`)**
    - Custom Canvas/SVG charts (weekly volume, monthly consultations, appointment status).
20. **Phase 20: Responsive Tuning & Accessibility Polish**
    - Viewport breakpoint testing (1200px, 992px, 768px, 576px), keyboard trap verification.
21. **Phase 21: Full PRD Audit & Demo Scenario Verification**
    - End-to-end rehearsal of the 24-step demo scenario defined in PRD Section 29.
