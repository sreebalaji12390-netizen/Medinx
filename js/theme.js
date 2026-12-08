/**
 * MEDINEXUS — GLOBAL THEME CONTROLLER & SYSTEM MANAGER
 * Phase 4.9 Global Theming Engine
 * Single Source of Truth for Medinexus Theme Persistence
 */

export const THEME_STORAGE_KEY = 'medinexus-theme';
export const SETTINGS_STORAGE_KEY = 'medinexus_settings';

let mediaQueryListener = null;

/**
 * Resolves current theme setting to concrete 'light' or 'dark'
 * @param {string} theme - 'dark' | 'light' | 'system'
 * @returns {'dark' | 'light'}
 */
export function resolveTheme(theme) {
  if (theme === 'system') {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'dark';
  }
  return theme === 'light' ? 'light' : 'dark';
}

/**
 * Gets the current raw saved theme preference ('dark' | 'light' | 'system')
 */
export function getSavedTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') {
      return raw;
    }
    // Check medinexus_settings appearance theme if available
    const settingsRaw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (settingsRaw) {
      const parsed = JSON.parse(settingsRaw);
      if (parsed?.appearance?.theme) {
        return parsed.appearance.theme;
      }
    }
  } catch (err) {
    console.warn('[Theme] Failed to read theme from storage:', err);
  }
  return 'dark';
}

/**
 * Applies the given theme to document.documentElement
 * @param {string} theme - 'dark' | 'light' | 'system'
 */
export function applyTheme(theme) {
  const targetTheme = theme || getSavedTheme();
  const effectiveTheme = resolveTheme(targetTheme);

  document.documentElement.setAttribute('data-theme', effectiveTheme);
  document.documentElement.setAttribute('data-theme-setting', targetTheme);

  // Update meta theme-color tag for mobile status bars
  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', effectiveTheme === 'light' ? '#EEF2F8' : '#030914');
  }

  // Manage system media query listener
  if (typeof window !== 'undefined' && window.matchMedia) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    if (mediaQueryListener) {
      try {
        mql.removeEventListener('change', mediaQueryListener);
      } catch (e) {
        mql.removeListener(mediaQueryListener);
      }
      mediaQueryListener = null;
    }

    if (targetTheme === 'system') {
      mediaQueryListener = (e) => {
        const sysEffective = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', sysEffective);
        if (metaThemeColor) {
          metaThemeColor.setAttribute('content', sysEffective === 'light' ? '#EEF2F8' : '#030914');
        }
        window.dispatchEvent(new CustomEvent('medinexus-theme-changed', {
          detail: { theme: 'system', effectiveTheme: sysEffective }
        }));
      };

      try {
        mql.addEventListener('change', mediaQueryListener);
      } catch (e) {
        mql.addListener(mediaQueryListener);
      }
    }
  }

  // Dispatch custom event for UI components to react if needed
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('medinexus-theme-changed', {
      detail: { theme: targetTheme, effectiveTheme }
    }));
  }

  return effectiveTheme;
}

/**
 * Persists and applies a new theme setting across the entire portal
 * @param {'dark' | 'light' | 'system'} theme
 */
export function setTheme(theme) {
  if (theme !== 'light' && theme !== 'dark' && theme !== 'system') {
    theme = 'dark';
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);

    // Sync with medinexus_settings object
    const settingsRaw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (settingsRaw) {
      try {
        const parsed = JSON.parse(settingsRaw);
        if (!parsed.appearance) parsed.appearance = {};
        parsed.appearance.theme = theme;
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(parsed));
      } catch (e) {
        // ignore JSON errors
      }
    }
  } catch (err) {
    console.error('[Theme] Failed to persist theme:', err);
  }

  return applyTheme(theme);
}

/**
 * Initializes theme immediately upon module load
 */
export function initTheme() {
  const current = getSavedTheme();
  applyTheme(current);
  return current;
}

// Auto-run on execution
if (typeof document !== 'undefined') {
  initTheme();
}

// Expose globally on window for inline scripts / compatibility
if (typeof window !== 'undefined') {
  window.MedinexusTheme = {
    get: getSavedTheme,
    set: setTheme,
    apply: applyTheme,
    resolve: resolveTheme,
    init: initTheme
  };
}
