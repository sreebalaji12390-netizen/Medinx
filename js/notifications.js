/**
 * MEDINEXUS — CENTRAL NOTIFICATION SYSTEM
 * Phase 4.8 — Unified Notification Management Layer
 *
 * Provides persistent storage, unread count tracking, dynamic header dropdown,
 * real-time badge synchronization across all pages, and the full Notifications Center.
 */

import { Storage, STORAGE_KEYS } from './storage.js';
import { showToast } from './toast.js';

// ============================================================
// DEFAULT SEED NOTIFICATIONS (Aligned with Patient & Clinical Data)
// ============================================================
const DEFAULT_NOTIFICATIONS = [
  {
    id: 'notif_001',
    category: 'telemedicine',
    title: 'Consultation Starting Soon',
    message: 'Your video consultation with Dr. Sarah Wilson starts in 1 hour (10:30 AM).',
    timeAgo: '10 min ago',
    unread: true,
    actionUrl: 'telemedicine.html?id=apt_001',
    actionLabel: 'Join Call'
  },
  {
    id: 'notif_002',
    category: 'lab',
    title: 'Complete Blood Count (CBC) Available',
    message: 'All parameters within normal reference limits. Diagnostic report generated and ready for review.',
    timeAgo: '2 hours ago',
    unread: true,
    actionUrl: 'prescriptions.html',
    actionLabel: 'View Lab Report'
  },
  {
    id: 'notif_003',
    category: 'appointment',
    title: 'Appointment Confirmed',
    message: 'Your Dermatology consultation with Dr. Emily Carter is confirmed for Aug 29 at 10:00 AM.',
    timeAgo: '4 hours ago',
    unread: true,
    actionUrl: 'appointments.html',
    actionLabel: 'View Appointment'
  },
  {
    id: 'notif_004',
    category: 'prescription',
    title: 'Prescription Added: Atorvastatin 20mg',
    message: 'Dr. Sarah Wilson has updated your daily cholesterol reducer regimen and dosage instructions.',
    timeAgo: 'Yesterday',
    unread: false,
    actionUrl: 'prescriptions.html',
    actionLabel: 'View Prescription'
  },
  {
    id: 'notif_005',
    category: 'health',
    title: 'Health Telemetry Synced',
    message: 'Your resting heart rate (72 bpm) and blood pressure (122/80) have been recorded in your Health Records.',
    timeAgo: '2 days ago',
    unread: false,
    actionUrl: 'health-timeline.html',
    actionLabel: 'View Records'
  },
  {
    id: 'notif_006',
    category: 'system',
    title: 'Profile & Insurance Verified',
    message: 'Medinexus Shield Health Gold Tier policy (MSH-884920-A) is active and verified.',
    timeAgo: 'Aug 24',
    unread: false,
    actionUrl: 'patient-profile.html',
    actionLabel: 'View Profile'
  }
];

// ============================================================
// REPOSITORY & LOCALSTORAGE HELPERS
// ============================================================
export function getNotifications() {
  const stored = Storage.get(STORAGE_KEYS.NOTIFICATIONS);
  if (!stored || !Array.isArray(stored)) {
    Storage.set(STORAGE_KEYS.NOTIFICATIONS, DEFAULT_NOTIFICATIONS);
    return [...DEFAULT_NOTIFICATIONS];
  }
  return stored;
}

export function saveNotifications(items) {
  Storage.set(STORAGE_KEYS.NOTIFICATIONS, items);
  dispatchNotificationUpdate();
}

export function getUnreadCount() {
  const items = getNotifications();
  return items.filter(n => n.unread).length;
}

export function markAsRead(id) {
  const items = getNotifications().map(n => {
    if (n.id === id) return { ...n, unread: false };
    return n;
  });
  saveNotifications(items);
}

export function markAllAsRead() {
  const items = getNotifications().map(n => ({ ...n, unread: false }));
  saveNotifications(items);
}

export function removeNotification(id) {
  const items = getNotifications().filter(n => n.id !== id);
  saveNotifications(items);
}

export function clearAllNotifications() {
  saveNotifications([]);
}

export function addNotification(notif) {
  const items = getNotifications();
  const newItem = {
    id: `notif_${Date.now()}`,
    timeAgo: 'Just now',
    unread: true,
    ...notif
  };
  items.unshift(newItem);
  saveNotifications(items);
}

// Custom Event Dispatcher for cross-component sync
export function dispatchNotificationUpdate() {
  window.dispatchEvent(new CustomEvent('medinexus:notifications-updated'));
}

// Category Icon & Color Resolver
export function getCategoryMeta(category) {
  switch (category) {
    case 'telemedicine':
      return {
        iconClass: 'cyan',
        label: 'Telemedicine',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>`
      };
    case 'lab':
      return {
        iconClass: 'purple',
        label: 'Lab Report',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 2v7.31M14 2v7.31M8.5 2h7M14 9.3a6.5 6.5 0 1 1-4 0"></path></svg>`
      };
    case 'appointment':
      return {
        iconClass: 'blue',
        label: 'Appointment',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`
      };
    case 'prescription':
      return {
        iconClass: 'amber',
        label: 'Prescription',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.5 20.5L3.5 13.5C1.5 11.5 1.5 8.5 3.5 6.5C5.5 4.5 8.5 4.5 10.5 6.5L17.5 13.5C19.5 15.5 19.5 18.5 17.5 20.5C15.5 22.5 12.5 22.5 10.5 20.5Z"></path><line x1="8.5" y1="8.5" x2="15.5" y2="15.5"></line></svg>`
      };
    case 'health':
      return {
        iconClass: 'green',
        label: 'Health Records',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 12h-4l-3 9L9 3l-3 9H2"></path></svg>`
      };
    default:
      return {
        iconClass: 'cyan',
        label: 'System',
        svg: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`
      };
  }
}

// ============================================================
// HEADER NOTIFICATIONS DROPDOWN (Reusable on all pages)
// ============================================================
export function initHeaderNotifications() {
  const notifBtn = document.getElementById('btn-header-notif');
  const notifDropdown = document.getElementById('header-notif-dropdown');

  if (!notifBtn || !notifDropdown) return;

  function renderDropdown() {
    const items = getNotifications();
    const unreadCount = getUnreadCount();

    // Update Bell Button Badges
    let badgeEl = notifBtn.querySelector('.notif-bell-count');
    let pulseDot = notifBtn.querySelector('.notif-pulse-dot');

    if (unreadCount > 0) {
      if (!badgeEl) {
        badgeEl = document.createElement('span');
        badgeEl.className = 'notif-bell-count';
        notifBtn.appendChild(badgeEl);
      }
      badgeEl.textContent = unreadCount > 9 ? '9+' : unreadCount;
      if (pulseDot) pulseDot.style.display = 'block';
    } else {
      if (badgeEl) badgeEl.remove();
      if (pulseDot) pulseDot.style.display = 'none';
    }

    // Update Sidebar Badges
    document.querySelectorAll('.sidebar-nav-badge').forEach(sBadge => {
      const parentLink = sBadge.closest('a');
      if (parentLink && parentLink.getAttribute('href')?.includes('notifications.html')) {
        if (unreadCount > 0) {
          sBadge.textContent = unreadCount;
          sBadge.style.display = 'inline-flex';
        } else {
          sBadge.style.display = 'none';
        }
      }
    });

    // Render Dropdown Content
    notifDropdown.innerHTML = `
      <div class="notif-dropdown-top">
        <div class="notif-dropdown-title-wrap">
          <h4 class="notif-dropdown-heading">Notifications</h4>
          ${unreadCount > 0 ? `<span class="notif-dropdown-count-tag">${unreadCount} New</span>` : ''}
        </div>
        <div class="notif-dropdown-actions">
          ${unreadCount > 0 ? `<button type="button" class="notif-btn-mark-read-all" id="btn-mark-all-read-dropdown">Mark all read</button>` : ''}
        </div>
      </div>

      <div class="notif-dropdown-items-wrap">
        ${items.length === 0 ? `
          <div class="notif-drop-empty">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="color:var(--text-muted); margin-bottom:6px;"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
            <div>You're all caught up</div>
            <div style="font-size:0.72rem; color:var(--text-muted); margin-top:2px;">No notifications at the moment.</div>
          </div>
        ` : items.map(n => {
          const meta = getCategoryMeta(n.category);
          return `
            <div class="notif-drop-item ${n.unread ? 'unread' : ''}" data-id="${n.id}">
              <div class="notif-drop-icon ${meta.iconClass}">
                ${meta.svg}
              </div>
              <div class="notif-drop-content">
                <div class="notif-drop-title">
                  <span>${n.title}</span>
                  <button type="button" class="notif-drop-dismiss" data-id="${n.id}" title="Remove notification" aria-label="Remove notification">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                  </button>
                </div>
                <div class="notif-drop-desc">${n.message}</div>
                <div class="notif-drop-meta">
                  <span>${n.timeAgo}</span>
                  ${n.actionUrl ? `<a href="${n.actionUrl}" class="notif-btn-link" style="font-size:0.68rem; padding:2px 6px;">${n.actionLabel || 'View'}</a>` : ''}
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="notif-dropdown-footer">
        <a href="notifications.html" class="notif-dropdown-view-all">
          <span>View Notification Center</span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        </a>
      </div>
    `;

    // Dropdown Item Click (Mark Read)
    notifDropdown.querySelectorAll('.notif-drop-item').forEach(itemEl => {
      itemEl.addEventListener('click', (e) => {
        if (e.target.closest('.notif-drop-dismiss') || e.target.closest('.notif-btn-link')) return;
        const id = itemEl.dataset.id;
        markAsRead(id);
      });
    });

    // Dropdown Item Dismiss (X)
    notifDropdown.querySelectorAll('.notif-drop-dismiss').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        removeNotification(id);
      });
    });

    // Mark All Read Button
    document.getElementById('btn-mark-all-read-dropdown')?.addEventListener('click', (e) => {
      e.stopPropagation();
      markAllAsRead();
      showToast('All notifications marked as read.', 'info');
    });
  }

  // Initial render
  renderDropdown();

  // Listen for storage updates
  window.addEventListener('medinexus:notifications-updated', renderDropdown);
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.NOTIFICATIONS) renderDropdown();
  });

  // Toggle Dropdown
  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = notifDropdown.classList.contains('show') || notifDropdown.classList.contains('active');
    if (isOpen) {
      notifDropdown.classList.remove('show', 'active');
    } else {
      renderDropdown();
      notifDropdown.classList.add('show', 'active');
    }
  });

  // Outside click & Escape dismiss
  document.addEventListener('click', (e) => {
    if (!notifBtn.contains(e.target) && !notifDropdown.contains(e.target)) {
      notifDropdown.classList.remove('show', 'active');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      notifDropdown.classList.remove('show', 'active');
    }
  });
}

// ============================================================
// DEDICATED NOTIFICATIONS PAGE (notifications.html)
// ============================================================
export function initNotificationsPage() {
  let currentFilter = 'all';

  function renderPage() {
    const allItems = getNotifications();
    const unreadCount = getUnreadCount();

    // Update Header Pill
    const pillEl = document.getElementById('notif-page-unread-pill');
    if (pillEl) {
      if (unreadCount > 0) {
        pillEl.style.display = 'inline-flex';
        pillEl.textContent = `${unreadCount} Unread`;
      } else {
        pillEl.style.display = 'none';
      }
    }

    // Update Filter Tab Counts
    const countAll = allItems.length;
    const countUnread = unreadCount;
    const countApt = allItems.filter(n => n.category === 'appointment').length;
    const countLabRx = allItems.filter(n => n.category === 'lab' || n.category === 'prescription').length;
    const countTele = allItems.filter(n => n.category === 'telemedicine').length;
    const countSys = allItems.filter(n => n.category === 'system' || n.category === 'health').length;

    const setTabCount = (id, count) => {
      const el = document.getElementById(id);
      if (el) el.textContent = count;
    };
    setTabCount('tab-count-all', countAll);
    setTabCount('tab-count-unread', countUnread);
    setTabCount('tab-count-apt', countApt);
    setTabCount('tab-count-lab-rx', countLabRx);
    setTabCount('tab-count-tele', countTele);
    setTabCount('tab-count-system', countSys);

    // Filter Items
    let filtered = allItems;
    if (currentFilter === 'unread') {
      filtered = allItems.filter(n => n.unread);
    } else if (currentFilter === 'appointment') {
      filtered = allItems.filter(n => n.category === 'appointment');
    } else if (currentFilter === 'lab_rx') {
      filtered = allItems.filter(n => n.category === 'lab' || n.category === 'prescription');
    } else if (currentFilter === 'telemedicine') {
      filtered = allItems.filter(n => n.category === 'telemedicine');
    } else if (currentFilter === 'system') {
      filtered = allItems.filter(n => n.category === 'system' || n.category === 'health');
    }

    // Render Cards
    const container = document.getElementById('notif-cards-container');
    const emptyState = document.getElementById('notif-empty-state');

    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.add('visible');
      return;
    }

    if (emptyState) emptyState.classList.remove('visible');

    container.innerHTML = filtered.map(n => {
      const meta = getCategoryMeta(n.category);
      return `
        <div class="notif-card ${n.unread ? 'unread' : ''}" data-id="${n.id}">
          <div class="notif-icon-box ${meta.iconClass}">
            ${meta.svg}
          </div>

          <div class="notif-card-body">
            <div class="notif-card-top">
              <h3 class="notif-card-title">
                ${n.unread ? `<span class="notif-unread-dot" title="Unread notification"></span>` : ''}
                ${n.title}
              </h3>
              <span class="notif-card-time">${n.timeAgo}</span>
            </div>

            <p class="notif-card-message">${n.message}</p>

            <div class="notif-card-footer">
              <span class="notif-badge-type">${meta.label}</span>

              <div style="display:flex; align-items:center; gap:8px;">
                ${n.actionUrl ? `
                  <a href="${n.actionUrl}" class="notif-btn-link" data-id="${n.id}">
                    <span>${n.actionLabel || 'View Details'}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
                  </a>
                ` : ''}
                <button type="button" class="notif-btn-dismiss btn-dismiss-card" data-id="${n.id}" title="Remove notification" aria-label="Remove notification">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    // Bind Card Click (Mark Read)
    container.querySelectorAll('.notif-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('.notif-btn-dismiss') || e.target.closest('.notif-btn-link')) return;
        const id = card.dataset.id;
        markAsRead(id);
      });
    });

    // Action Link Click (Mark Read before redirect)
    container.querySelectorAll('.notif-btn-link').forEach(link => {
      link.addEventListener('click', () => {
        const id = link.dataset.id;
        if (id) markAsRead(id);
      });
    });

    // Dismiss Button Click
    container.querySelectorAll('.btn-dismiss-card').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        removeNotification(id);
        showToast('Notification removed.', 'info');
      });
    });
  }

  // Filter Tabs
  document.querySelectorAll('.notif-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.notif-tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFilter = btn.dataset.filter || 'all';
      renderPage();
    });
  });

  // Mark All Read Button
  document.getElementById('btn-notif-mark-all-read')?.addEventListener('click', () => {
    markAllAsRead();
    showToast('All notifications marked as read.', 'success');
  });

  // Clear All Button
  document.getElementById('btn-notif-clear-all')?.addEventListener('click', () => {
    if (confirm('Clear all notifications from your notification center?')) {
      clearAllNotifications();
      showToast('All notifications cleared.', 'info');
    }
  });

  // Reset filter on empty state
  document.getElementById('btn-reset-notif-filter')?.addEventListener('click', () => {
    currentFilter = 'all';
    document.querySelectorAll('.notif-tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.filter === 'all');
    });
    renderPage();
  });

  // Initial render
  renderPage();

  // Cross-component sync
  window.addEventListener('medinexus:notifications-updated', renderPage);
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.NOTIFICATIONS) renderPage();
  });
}
