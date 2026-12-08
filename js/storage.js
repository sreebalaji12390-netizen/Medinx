/**
 * MEDINEXUS — Centralized LocalStorage Management Layer
 * Vanilla ES6 Module
 */

export const STORAGE_KEYS = {
  AUTH: 'medinexus_auth',
  ROLE: 'medinexus_userRole',
  USER: 'medinexus_currentUser',
  PATIENTS: 'medinexus_patients',
  DOCTORS: 'medinexus_doctors',
  APPOINTMENTS: 'medinexus_appointments',
  PRESCRIPTIONS: 'medinexus_prescriptions',
  LAB_REPORTS: 'medinexus_labReports',
  NOTIFICATIONS: 'medinexus_notifications',
  DOCTOR_AVAILABILITY: 'medinexus_doctorAvailability',
  THEME: 'medinexus_theme'
};

export const Storage = {
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (err) {
      console.warn(`Storage get error for key "${key}":`, err);
      return defaultValue;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Storage set error for key "${key}":`, err);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (err) {
      console.error(`Storage remove error for key "${key}":`, err);
      return false;
    }
  },

  clearAuth() {
    this.remove(STORAGE_KEYS.AUTH);
    this.remove(STORAGE_KEYS.ROLE);
    this.remove(STORAGE_KEYS.USER);
  }
};
