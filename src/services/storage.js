// Persistence layer: load/save/reset game state in localStorage.
// No React here. A corrupt or missing save falls back to a fresh game so the
// player never gets stuck on a broken save.

const STORAGE_KEY = 'ai-token-clicker/save';

// A brand-new game: no tokens, nothing owned, no upgrades or achievements.
export function freshState() {
  return {
    balance: 0,
    owned: {},
    generatorUpgrades: {},
    upgrades: {},
    achievements: {},
    totalEarned: 0,
    clickCount: 0,
  };
}

// Fill in any fields a save is missing so older saves load without breaking.
function normalize(state) {
  return { ...freshState(), ...state };
}

// True only for a well-formed persisted state shape.
function isValidState(value) {
  return (
    value !== null &&
    typeof value === 'object' &&
    typeof value.balance === 'number' &&
    Number.isFinite(value.balance) &&
    value.owned !== null &&
    typeof value.owned === 'object'
  );
}

// Load the saved game, or a fresh one if nothing valid is stored.
export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return freshState();

    const parsed = JSON.parse(raw);
    return isValidState(parsed) ? normalize(parsed) : freshState();
  } catch {
    return freshState();
  }
}

// Persist the current game state. Swallows write errors (e.g. private mode).
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore: a failed autosave should never crash the game.
  }
}

// Clear any saved progress and return a fresh game state.
export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore: nothing more we can do if removal fails.
  }
  return freshState();
}
