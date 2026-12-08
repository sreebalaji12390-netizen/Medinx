/**
 * MEDINEXUS — Demo Authentication & Role-Based Session Controller
 * Vanilla ES6 Module
 * Single Source of Truth: PRD Section 11, 18, 29
 */

import { Storage, STORAGE_KEYS } from './storage.js';

// Exact Demo Personas and Credentials defined in the PRD
export const DEMO_ACCOUNTS = {
  patient: {
    email: 'patient@medinexus.demo',
    password: 'patient123',
    role: 'patient',
    dashboardUrl: 'patient-dashboard.html',
    user: {
      id: 'pat_001',
      name: 'Alex Morgan',
      email: 'patient@medinexus.demo',
      role: 'patient',
      age: 32,
      gender: 'Male',
      bloodGroup: 'O+',
      avatar: 'AM'
    }
  },
  doctor: {
    email: 'doctor@medinexus.demo',
    password: 'doctor123',
    role: 'doctor',
    dashboardUrl: 'doctor-dashboard.html',
    user: {
      id: 'doc_001',
      name: 'Dr. Sarah Wilson',
      email: 'doctor@medinexus.demo',
      role: 'doctor',
      specialty: 'Cardiology',
      experienceYears: 12,
      avatar: 'SW'
    }
  }
};

/**
 * Authenticates user credentials against the selected role's demo account.
 * @param {string} email
 * @param {string} password
 * @param {'patient'|'doctor'} role
 * @returns {{ success: boolean, error?: string, redirectUrl?: string, user?: object }}
 */
export function authenticate(email, password, role = 'patient') {
  const trimmedEmail = (email || '').trim().toLowerCase();
  const trimmedPassword = (password || '').trim();

  // 1. Validation for empty inputs
  if (!trimmedEmail && !trimmedPassword) {
    return { success: false, error: 'Please enter your email and password.' };
  }
  if (!trimmedEmail) {
    return { success: false, error: 'Please enter your email or ID.' };
  }
  if (!trimmedPassword) {
    return { success: false, error: 'Please enter your password.' };
  }

  // 2. Validate selected role
  if (!role || !DEMO_ACCOUNTS[role]) {
    return { success: false, error: 'Please select a valid account type (Patient or Doctor).' };
  }

  const expectedAccount = DEMO_ACCOUNTS[role];

  // 3. Strict match against selected role credentials
  if (trimmedEmail === expectedAccount.email && trimmedPassword === expectedAccount.password) {
    // Construct session state
    const sessionData = {
      isAuthenticated: true,
      role: expectedAccount.role,
      userId: expectedAccount.user.id,
      loggedInAt: new Date().toISOString()
    };

    // Store in LocalStorage
    Storage.set(STORAGE_KEYS.AUTH, sessionData);
    Storage.set(STORAGE_KEYS.ROLE, expectedAccount.role);
    Storage.set(STORAGE_KEYS.USER, expectedAccount.user);

    return {
      success: true,
      redirectUrl: expectedAccount.dashboardUrl,
      user: expectedAccount.user
    };
  }

  // Check if user accidentally entered cross-role credentials
  const otherRole = role === 'patient' ? 'doctor' : 'patient';
  const otherAccount = DEMO_ACCOUNTS[otherRole];
  if (trimmedEmail === otherAccount.email && trimmedPassword === otherAccount.password) {
    return {
      success: false,
      error: `These credentials belong to a ${otherRole} account. Please select "${otherRole.toUpperCase()}" above to sign in.`
    };
  }

  // Generic friendly demo failure message
  return {
    success: false,
    error: "Those login details don't match our demo account."
  };
}

/**
 * Retrieves the current session object from LocalStorage.
 * @returns {{ isAuthenticated: boolean, role: string|null, userId: string|null }}
 */
export function getStoredAuth() {
  return Storage.get(STORAGE_KEYS.AUTH, {
    isAuthenticated: false,
    role: null,
    userId: null
  });
}

/**
 * Checks if there is an active authenticated session.
 * @returns {boolean}
 */
export function isAuthenticated() {
  const auth = getStoredAuth();
  return Boolean(auth && auth.isAuthenticated && auth.role);
}

/**
 * Returns current user's role or null.
 * @returns {'patient'|'doctor'|null}
 */
export function getUserRole() {
  const auth = getStoredAuth();
  return auth ? auth.role : null;
}

/**
 * Returns serialized current user profile.
 * @returns {object|null}
 */
export function getCurrentUser() {
  return Storage.get(STORAGE_KEYS.USER, null);
}

/**
 * Logs out the user, removes session keys, and redirects.
 * @param {string} redirectUrl - Target redirect URL after logout
 */
export function logout(redirectUrl = 'login.html') {
  Storage.clearAuth();
  window.location.href = redirectUrl;
}

/**
 * Route protection helper for future portal pages.
 * @param {'patient'|'doctor'} [allowedRole]
 * @returns {boolean} True if route is allowed, false if redirected
 */
export function guardRoute(allowedRole) {
  const auth = getStoredAuth();

  if (!auth || !auth.isAuthenticated) {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    window.location.href = `login.html?redirect=${encodeURIComponent(currentPath)}`;
    return false;
  }

  if (allowedRole && auth.role !== allowedRole) {
    // Cross-role guard: redirect to the user's correct dashboard
    const targetDashboard = auth.role === 'doctor' ? 'doctor-dashboard.html' : 'patient-dashboard.html';
    window.location.href = targetDashboard;
    return false;
  }

  return true;
}
