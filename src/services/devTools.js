// Pure dev-only helpers for manipulating game state while testing later stages.
// No React, no DOM. Immutable: every function returns a new state and never
// mutates its arguments. State shape: { balance: number, owned: { [id]: count } }.
import { GENERATORS } from '../data/generators.js';

// A generous balance for "max" scenarios; large but stays a safe finite number.
const MAX_BALANCE = 1e15;
// How many of each generator "max out everything" grants.
const MAX_OWNED_PER_GENERATOR = 100;

// Add tokens to the balance (dev freebie). Non-positive/invalid amounts no-op.
export function addTokens(state, amount) {
  if (!Number.isFinite(amount) || amount <= 0) return state;
  return { ...state, balance: state.balance + amount };
}

// Grant one unit of a generator for free (no cost deducted).
export function grantGenerator(state, generatorId) {
  const owned = state.owned[generatorId] ?? 0;
  return {
    ...state,
    owned: { ...state.owned, [generatorId]: owned + 1 },
  };
}

// Set the owned count of a generator directly. Clamps to a non-negative integer.
export function setOwned(state, generatorId, count) {
  if (!Number.isFinite(count)) return state;
  const safeCount = Math.max(0, Math.floor(count));
  return {
    ...state,
    owned: { ...state.owned, [generatorId]: safeCount },
  };
}

// Preset: own at least one of every generator up to (and including) tierIndex
// (0-based into GENERATORS). Lower/other tiers are left untouched.
export function presetOwnUpTo(state, tierIndex) {
  const owned = { ...state.owned };
  GENERATORS.forEach((generator, index) => {
    if (index <= tierIndex && (owned[generator.id] ?? 0) < 1) {
      owned[generator.id] = 1;
    }
  });
  return { ...state, owned };
}

// Max out everything: a huge balance and many of every generator.
export function maxAll(state) {
  const owned = {};
  GENERATORS.forEach((generator) => {
    owned[generator.id] = MAX_OWNED_PER_GENERATOR;
  });
  return { ...state, balance: MAX_BALANCE, owned };
}
