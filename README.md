# SMART DOCTOR CONNECT — MEDINEXUS
**AI-Powered Healthcare Connection & Management Platform**

> A frontend-only, modern healthcare technology platform built to seamlessly connect patients and doctors through an intelligent, visually stunning, and responsive digital experience.

---

## 1. Project Overview & Technology Stack
Medinexus is built adhering to strict frontend-only constraints, without relying on third-party SPA frameworks or CSS libraries.

- **Markup:** Semantic HTML5 (W3C validated, ARIA accessible)
- **Styling:** CSS3, CSS Custom Properties (Variables), Flexbox, CSS Grid, Glassmorphism, Keyframe Animations
- **Logic & Interactions:** Vanilla JavaScript (ES6+ Modules, Event Delegation, DOM APIs)
- **Data & State Management:** Browser `localStorage` and client-side relational mock fixtures
- **Visuals & Charts:** Native Inline SVG and HTML5 Canvas API (No chart libraries)
- **Typography:** Google Fonts (`Space Grotesk`, `Inter`, `Poppins`)

---

## 2. Directory & File Architecture
```
MEDINEXUS/
│
├── MEDINEXUS_PRD.pdf              # Single Source of Truth PRD Specification
├── ARCHITECTURE.md                 # Master Frontend System Architecture
├── PRD-CHECKLIST.md               # Complete Requirements Traceability Matrix
├── README.md                      # Platform documentation & setup
│
├── index.html                     # Public Platform Landing Page
├── login.html                     # Role-Based Demo Authentication
│
├── patient-dashboard.html         # Patient Central Health Overview
├── ai-assistant.html              # AI Healthcare Assistant & Triage
├── doctors.html                   # Doctor Discovery & Filter Engine
├── doctor-profile.html            # Doctor Public & Clinical Profile
├── appointments.html              # 5-Step Appointment Booking Wizard
├── appointment-details.html       # Individual Appointment Hub & Gateway
├── health-timeline.html           # Longitudinal Health History Timeline
├── prescriptions.html             # Patient Digital Prescription Wallet
├── lab-reports.html               # Diagnostic Reports & SVG Trendlines
├── telemedicine.html              # Simulated Video Consultation Suite
├── notifications.html             # Patient Notifications & Alert Feed
├── patient-profile.html           # Patient Profile & Settings Editor
│
├── doctor-dashboard.html          # Doctor Practice Command Center
├── doctor-appointments.html       # Doctor Schedule & Triage Table
├── doctor-patients.html           # Doctor Patient Directory Roster
├── patient-details.html           # Doctor Detailed Patient Dossier
├── doctor-consultation.html       # Doctor Clinical Workspace & Notes
├── doctor-prescriptions.html      # Doctor Prescription Generator
├── doctor-lab-reports.html        # Doctor Lab Orders & Diagnostic Desk
├── doctor-availability.html       # Doctor Weekly Hours & Slot Scheduler
├── doctor-analytics.html          # Practice Analytics (Canvas/SVG Charts)
├── doctor-notifications.html      # Doctor Clinical Alerts & Requests
│
├── css/
│   ├── variables.css              # Design tokens & color system
│   ├── reset.css                  # CSS box-sizing & browser reset
│   ├── typography.css             # Fluid typography & font scales
│   ├── global.css                 # Base page styles & ambient glows
│   ├── components.css             # Buttons, badges, tabs, chips, loaders
│   ├── navbar.css                 # Glassmorphic header navigation
│   ├── sidebar.css                # Collapsible portal sidebar navigation
│   ├── cards.css                  # Glass cards, stat widgets, vitals cards
│   ├── forms.css                  # Form controls, inputs, switch toggles
│   ├── modals.css                 # Accessible dialog & modal windows
│   ├── toast.css                  # Toast notification alert system
│   ├── animations.css             # Heartbeat ECG, AI orb, pulses, glows
│   ├── responsive.css             # Responsive breakpoint overrides
│   ├── style.css                  # Central CSS master bundle importer
│   └── pages/
│       ├── landing.css            # Landing page layout & hero animations
│       ├── login.css              # Split-screen futuristic login interface
│       ├── patient.css            # Patient portal specific page styles
│       └── doctor.css             # Doctor portal specific page styles
│
├── js/
│   ├── app.js                     # Platform bootstrap & route guard
│   ├── auth.js                    # Role-based demo auth controller
│   ├── navigation.js              # Active route handler & mobile drawer
│   ├── storage.js                 # Centralized LocalStorage API
│   ├── mock-data.js               # Relational realistic dataset
│   ├── ui.js                      # DOM helpers, formatters, skeleton engine
│   ├── modal.js                   # Accessible modal manager
│   ├── toast.js                   # Global toast alert dispatcher
│   ├── theme.js                   # Dark/Light theme manager
│   │
│   ├── patient/
│   │   ├── dashboard.js           # Patient vitals & dashboard logic
│   │   ├── ai-assistant.js        # AI triage & symptom checker logic
│   │   ├── doctors.js             # Doctor search, filters, matching score
│   │   ├── appointments.js        # 5-step booking stepper logic
│   │   ├── timeline.js            # Vertical timeline event builder
│   │   ├── prescriptions.js       # Prescription wallet & print handler
│   │   ├── lab-reports.js         # Lab report viewer & SVG trend graphs
│   │   ├── telemedicine.js        # Video room simulation & live chat
│   │   └── profile.js             # Patient profile form persistence
│   │
│   └── doctor/
│       ├── dashboard.js           # Doctor dashboard stats & daily timeline
│       ├── appointments.js        # Appointment approval & triage queue
│       ├── patients.js            # Patient search & clinical dossier link
│       ├── consultation.js        # Clinical exam notes & observation logger
│       ├── prescriptions.js       # Dynamic Rx composer & drug lookup
│       ├── lab-reports.js         # Diagnostic review & sign-off
│       ├── availability.js        # Weekly slot toggle scheduler
│       ├── analytics.js           # Practice analytics (Canvas/SVG charts)
│       └── profile.js             # Doctor qualifications & rates editor
│
└── assets/
    ├── images/                    # Doctor portraits, patient avatars
    ├── icons/                     # Inline SVG icons
    └── illustrations/             # High-tech medical illustrations
```

---

## 3. How to Run Locally
Since Medinexus uses standard browser technologies without build tools or dependencies, it can be launched immediately:
1. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox, Safari).
2. Alternatively, serve with any local static HTTP server:
   ```bash
   # Using Python 3 built-in server
   python -m http.server 3000
   ```
3. Open `http://localhost:3000` in your web browser.

---

## 4. Demo Accounts & Credentials
Quick login autofill buttons are available on `login.html`:
- **Patient Demo Persona:**
  - Email: `patient@medinexus.demo`
  - Password: `patient123`
  - Persona: Alex Morgan (32 yrs, General Checkup & Cardiology follow-up)
- **Doctor Demo Persona:**
  - Email: `doctor@medinexus.demo`
  - Password: `doctor123`
  - Persona: Dr. Sarah Wilson (Lead Cardiologist, 12 yrs experience)

---

## 5. Architectural & Design Documentation
For comprehensive details on page contracts, state models, component architectures, and requirement verification:
- See [`ARCHITECTURE.md`](ARCHITECTURE.md) for full architectural specifications.
- See [`PRD-CHECKLIST.md`](PRD-CHECKLIST.md) for the complete 33-point PRD requirement traceability matrix.
