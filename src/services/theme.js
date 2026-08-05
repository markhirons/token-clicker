// User colour-theme preference (light/dark), persisted to localStorage and
// reflected as a data-theme attribute on the document root. Best-effort:
// non-browser/test envs simply default to dark.
const STORAGE_KEY = 'ai-token-clicker/theme';
const DEFAULT_THEME = 'dark';

function readStored() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

let theme = readStored();

// Reflect the current theme onto <html> so CSS [data-theme="light"] applies.
function applyTheme() {
  try {
    document.documentElement.setAttribute('data-theme', theme);
  } catch {
    // No DOM (e.g. SSR/tests without jsdom); ignore.
  }
}
applyTheme();

export function getTheme() {
  return theme;
}

export function setTheme(value) {
  theme = value === 'light' ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Persistence is best-effort; ignore storage failures.
  }
  applyTheme();
  return theme;
}

export function toggleTheme() {
  return setTheme(theme === 'light' ? 'dark' : 'light');
}
