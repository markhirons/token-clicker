// Pure golden-token / frenzy logic — no React, no DOM, no timers.
// A golden token drifts through the terminal stream once mid-tier generators
// are owned; clicking it grants a short click-power frenzy.

// Frenzy lasts 10s and multiplies manual click power by 10.
export const FRENZY_MS = 10000;
export const FRENZY_MULTIPLIER = 10;

// Golden tokens only start appearing once a generator at this index (the 5th,
// Voice Assistant) or higher is owned.
export const GOLDEN_TIER_THRESHOLD = 4;

// Average gap between spawns (~3 min), with random spread around it.
export const SPAWN_MEAN_MS = 180000;
export const SPAWN_SPREAD_MS = 120000;

// How long a golden token stays on screen before it drifts away unclicked.
export const GOLDEN_LIFETIME_MS = 9000;

// True once the player owns a generator at or past the golden threshold tier.
export function goldenUnlocked(generators) {
  return generators.some(
    (generator, index) =>
      index >= GOLDEN_TIER_THRESHOLD && (generator.owned ?? 0) > 0,
  );
}

// Randomized delay until the next spawn, clamped so it never fires instantly.
export function rollSpawnDelay(rng = Math.random) {
  const offset = (rng() * 2 - 1) * SPAWN_SPREAD_MS;
  return Math.max(30000, SPAWN_MEAN_MS + offset);
}

// True while a frenzy started at `frenzyUntil` is still running.
export function isFrenzyActive(frenzyUntil, now = Date.now()) {
  return typeof frenzyUntil === 'number' && now < frenzyUntil;
}

// Timestamp a frenzy started now should end at.
export function frenzyEndTime(now = Date.now()) {
  return now + FRENZY_MS;
}
