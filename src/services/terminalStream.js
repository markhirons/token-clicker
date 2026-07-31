// Pure logic for the decorative terminal-stream background.
// No React, no DOM, no localStorage. Functions never mutate their arguments
// and accept an injectable `rng` so tests stay deterministic.

// --- Emission-rate tuning (tokens per second). Tunable. ---
const BASE = 0.5; // floor trickle at ~0 tps
const K = 6; // growth per order of magnitude of tps
const MIN = 0.2; // never fully stops while playing
const MAX = 200; // hard cap protecting performance

// How fast tokens appear, driven by the game's live token rate.
// Log-scaled and clamped — deliberately not 1:1 with tps.
export function emissionRate(tps) {
  const safeTps = Math.max(0, tps);
  const rate = BASE + K * Math.log10(1 + safeTps);
  return Math.min(MAX, Math.max(MIN, rate));
}

// Coherence (0..1) driven by the highest generator tier the player owns.
// 0 when nothing is owned; 1 once the final tier (Superintelligence) is owned.
// Eased with x^1.5 so early tiers barely nudge coherence.
export function coherenceForOwned(generators) {
  const total = generators.length;
  if (total === 0) return 0;

  let highestTierIndex = 0; // 1-based; 0 means nothing owned
  generators.forEach((generator, index) => {
    if (generator.owned > 0) highestTierIndex = index + 1;
  });

  return (highestTierIndex / total) ** 1.5;
}

// Split text into word+punctuation tokens for an LLM-token feel.
// Words (with apostrophes) stay intact; punctuation becomes its own token.
export function tokenize(text) {
  return text.match(/[\w']+|[^\w\s]/g) ?? [];
}

// Pick the next token to emit.
// streamState: { tokens: string[], pointer: number }.
// With probability `coherence` we emit the sequential token and advance the
// pointer (wrapping at the end); otherwise we emit a random token and leave the
// pointer untouched. Inputs are never mutated.
export function nextToken(streamState, coherence, rng = Math.random) {
  const { tokens, pointer } = streamState;
  if (tokens.length === 0) return { token: '', nextState: streamState };

  if (rng() < coherence) {
    const token = tokens[pointer % tokens.length];
    const nextPointer = (pointer + 1) % tokens.length;
    return { token, nextState: { ...streamState, pointer: nextPointer } };
  }

  const index = Math.floor(rng() * tokens.length) % tokens.length;
  return { token: tokens[index], nextState: streamState };
}
