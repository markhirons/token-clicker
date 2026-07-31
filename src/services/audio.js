// User audio preference (mute toggle), persisted to localStorage.
// Best-effort persistence: non-browser/test envs simply default to unmuted.
const STORAGE_KEY = 'ai-token-clicker/muted';

let muted = false;
try {
  muted = localStorage.getItem(STORAGE_KEY) === 'true';
} catch {
  muted = false;
}

export function isAudioMuted() {
  return muted;
}

export function setAudioMuted(value) {
  muted = Boolean(value);
  try {
    localStorage.setItem(STORAGE_KEY, String(muted));
  } catch {
    // Persistence is best-effort; ignore storage failures.
  }
  return muted;
}

export function toggleAudioMuted() {
  return setAudioMuted(!muted);
}
