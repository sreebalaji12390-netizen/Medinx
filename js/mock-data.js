/**
 * MEDINEXUS — CENTRAL MOCK DATA REPOSITORY
 * Vanilla ES6 Data Module (PRD Section 11, 12, 13, 14, 15, 16)
 * Single Source of Truth for Demo Application States
 */

// 1. PATIENT DEMO PERSONA
export const PATIENT_DATA = {
  id: 'MN-10284',
  internalId: 'pat_001',
  name: 'Alex Johnson',
  greetingName: 'Alex',
  email: 'patient@medinexus.demo',
  role: 'patient',
  age: 24,
  gender: 'Male',
  bloodGroup: 'O+',
  avatar: 'AJ',
  phone: '+1 (555) 234-8901',
  lastCheckup: 'Aug 2026',
  insuranceProvider: 'Medinexus Shield Health (Gold Tier)',
  policyNumber: 'MSH-884920-A',
  emergencyContact: {
    name: 'Sarah Johnson',
    relation: 'Sister',
    phone: '+1 (555) 890-1234'
  },
  allergies: ['Penicillin', 'Peanuts (Mild)'],
  chronicConditions: ['Hypertension (Stage 1 - Controlled)', 'Seasonal Allergies']
};

// 2. CLINICAL HEALTH SNAPSHOT TELEMETRY
export const HEALTH_SNAPSHOT = {
  heartRate: {
    value: 72,
    unit: 'bpm',
    status: 'Normal (Resting)',
    statusType: 'success',
    badge: 'Optimal',
    trend: 'stable',
    history: [68, 70, 74, 71, 73, 72]
  },
  bloodPressure: {
    value: '120/80',
    unit: 'mmHg',
    status: 'Optimal Pressure',
    statusType: 'success',
    badge: 'Normal',
    trend: 'stable',
    systolic: 120,
    diastolic: 80
  },
  spO2: {
    value: 98,
    unit: '%',
    status: 'Normal Saturation',
    statusType: 'success',
    badge: '98%',
    trend: 'optimal'
  },
  temperature: {
    value: 98.6,
    unit: '°F',
    status: 'Normal Oral',
    statusType: 'success',
    badge: 'Normal',
    trend: 'stable'
  },
  healthScore: {
    score: 92,
    max: 100,
    label: 'Excellent',
    statusType: 'success',
    percent: 92,
    summary: 'Top 5% Clinical Wellness Tier',
    keyFactors: [
      'Vital Stability',
      'Medication Adherence (100%)',
      'Regular Annual Checkup'
    ]
  }
};

// 3. UPCOMING APPOINTMENTS
export const UPCOMING_APPOINTMENTS = [
  {
    id: 'apt_001',
    doctor: {
      id: 'doc_001',
      name: 'Dr. Sarah Wilson',
      specialty: 'Cardiologist',
      avatar: 'SW',
      rating: 4.9,
      reviewsCount: 184,
      clinic: 'Medinexus Heart & Vascular Pavilion',
      image: null
    },
    dateLabel: 'Today',
    dateFormatted: 'Aug 30, 2026',
    time: '10:30 AM',
    duration: '30 mins',
    type: 'Video Consultation',
    typeIcon: 'video',
    status: 'Confirmed',
    statusType: 'success',
    meetingUrl: 'telemedicine.html?id=apt_001',
    detailsUrl: 'appointment-details.html?id=apt_001',
    instructions: 'Please have your latest blood pressure log ready before connecting.'
  },
  {
    id: 'apt_002',
    doctor: {
      id: 'doc_002',
      name: 'Dr. Michael Chen',
      specialty: 'Dermatologist',
      avatar: 'MC',
      rating: 4.8,
      reviewsCount: 142,
      clinic: 'Medinexus Skin Health Center'
    },
    dateLabel: 'Next Week',
    dateFormatted: 'Sep 05, 2026',
    time: '02:15 PM',
    duration: '20 mins',
    type: 'In-Person Consultation',
    typeIcon: 'map-pin',
    status: 'Scheduled',
    statusType: 'info',
    meetingUrl: null,
    detailsUrl: 'appointment-details.html?id=apt_002',
    instructions: 'Bring your current skin allergy medication.'
  }
];

// 4. RECENT HEALTH ACTIVITY FEED
export const RECENT_ACTIVITIES = [
  {
    id: 'act_001',
    title: 'Annual health checkup',
    timeAgo: '2 days ago',
    date: 'Aug 28, 2026',
    type: 'checkup',
    icon: 'stethoscope',
    doctorName: 'Dr. Sarah Wilson',
    badge: 'Completed',
    badgeType: 'success',
    description: 'General comprehensive physical and ECG testing concluded with optimal cardiovascular markers.'
  },
  {
    id: 'act_002',
    title: 'Prescription updated',
    timeAgo: '5 days ago',
    date: 'Aug 25, 2026',
    type: 'prescription',
    icon: 'pill',
    doctorName: 'Dr. Michael Chen',
    badge: 'Active (2 meds)',
    badgeType: 'info',
    description: 'Updated Cetirizine 10mg & Amlodipine 5mg dosage schedules.'
  },
  {
    id: 'act_003',
    title: 'Blood test report uploaded',
    timeAgo: '1 week ago',
    date: 'Aug 23, 2026',
    type: 'lab',
    icon: 'flask',
    doctorName: 'Medinexus Central Diagnostics',
    badge: 'Normal',
    badgeType: 'success',
    description: 'Complete Blood Count (CBC) and Lipid Profile results uploaded to your health timeline.'
  },
  {
    id: 'act_004',
    title: 'Consultation completed',
    timeAgo: '2 weeks ago',
    date: 'Aug 16, 2026',
    type: 'video',
    icon: 'video',
    doctorName: 'Dr. Emily Rodriguez',
    badge: 'Summary Ready',
    badgeType: 'secondary',
    description: 'Telehealth review for seasonal allergy symptoms and dietary optimization.'
  }
];

// 5. HEALTH JOURNEY ROADMAP STEPS
export const HEALTH_JOURNEY = {
  completedSteps: 4,
  totalSteps: 5,
  percentage: 80,
  steps: [
    { id: 1, label: 'Profile completed', completed: true, date: 'Aug 10' },
    { id: 2, label: 'Health assessment', completed: true, date: 'Aug 12' },
    { id: 3, label: 'First consultation', completed: true, date: 'Aug 16' },
    { id: 4, label: 'Health records connected', completed: true, date: 'Aug 23' },
    { id: 5, label: 'Routine checkup follow-up', completed: false, date: 'Pending' }
  ],
  nextRecommendedAction: {
    title: 'Schedule your next health checkup',
    description: 'Maintain your annual wellness timeline with your primary care specialist.',
    ctaText: 'Book Checkup',
    targetUrl: 'appointments.html'
  }
};

// 6. NOTIFICATIONS REPOSITORY
export const NOTIFICATIONS = [
  {
    id: 'notif_001',
    title: 'Consultation Starting Soon',
    message: 'Your video appointment with Dr. Sarah Wilson starts in 1 hour (10:30 AM).',
    timeAgo: '1 hour ago',
    unread: true,
    type: 'appointment',
    actionUrl: 'telemedicine.html?id=apt_001'
  },
  {
    id: 'notif_002',
    title: 'Lab Report Available',
    message: 'Lipid Profile and Metabolic Panel results are ready for download.',
    timeAgo: '1 day ago',
    unread: true,
    type: 'lab',
    actionUrl: 'health-timeline.html'
  },
  {
    id: 'notif_003',
    title: 'Medication Refill Reminder',
    message: 'Amlodipine 5mg refill recommendation processed by Dr. Wilson.',
    timeAgo: '3 days ago',
    unread: false,
    type: 'prescription',
    actionUrl: 'prescriptions.html'
  }
];
