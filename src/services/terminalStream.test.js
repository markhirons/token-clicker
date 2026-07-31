import { describe, it, expect } from 'vitest';
import {
  emissionRate,
  coherenceForOwned,
  tokenize,
  nextToken,
} from './terminalStream.js';

describe('emissionRate', () => {
  it('is monotonic non-decreasing in tps', () => {
    const samples = [0, 0.1, 1, 10, 100, 10_000, 1_000_000];
    const rates = samples.map(emissionRate);
    for (let i = 1; i < rates.length; i += 1) {
      expect(rates[i]).toBeGreaterThanOrEqual(rates[i - 1]);
    }
  });

  it('never drops below the MIN floor', () => {
    expect(emissionRate(0)).toBeGreaterThanOrEqual(0.2);
    expect(emissionRate(-100)).toBeGreaterThanOrEqual(0.2);
  });

  it('caps at MAX for very large tps', () => {
    expect(emissionRate(1_000_000)).toBe(35);
    expect(emissionRate(1e12)).toBe(35);
  });
});

describe('coherenceForOwned', () => {
  const generators = Array.from({ length: 11 }, (_, i) => ({
    id: `gen-${i}`,
    owned: 0,
  }));

  it('returns 0 when nothing is owned', () => {
    expect(coherenceForOwned(generators)).toBe(0);
  });

  it('returns 0 for an empty list', () => {
    expect(coherenceForOwned([])).toBe(0);
  });

  it('returns 1 when the final tier is owned', () => {
    const withTop = generators.map((g, i) =>
      i === 10 ? { ...g, owned: 1 } : g,
    );
    expect(coherenceForOwned(withTop)).toBe(1);
  });

  it('increases as higher tiers are unlocked', () => {
    const ownUpTo = (tier) =>
      coherenceForOwned(
        generators.map((g, i) => (i <= tier ? { ...g, owned: 1 } : g)),
      );
    expect(ownUpTo(0)).toBeLessThan(ownUpTo(4));
    expect(ownUpTo(4)).toBeLessThan(ownUpTo(9));
    expect(ownUpTo(9)).toBeLessThan(ownUpTo(10));
  });

  it('uses the highest owned tier, ignoring lower gaps', () => {
    const onlyMid = generators.map((g, i) =>
      i === 5 ? { ...g, owned: 3 } : g,
    );
    expect(coherenceForOwned(onlyMid)).toBeCloseTo((6 / 11) ** 1.5, 10);
  });
});

describe('tokenize', () => {
  it('splits words and punctuation into separate tokens', () => {
    expect(tokenize('Hi there!')).toEqual(['Hi', 'there', '!']);
  });

  it('keeps apostrophes inside words', () => {
    expect(tokenize("Moxon's master")).toEqual(["Moxon's", 'master']);
  });

  it('returns an empty array for whitespace-only text', () => {
    expect(tokenize('   \n  ')).toEqual([]);
  });
});

describe('nextToken', () => {
  const tokens = ['alpha', 'beta', 'gamma'];

  it('emits the sequential token and advances the pointer when r < coherence', () => {
    const state = { tokens, pointer: 1 };
    const { token, nextState } = nextToken(state, 1, () => 0);
    expect(token).toBe('beta');
    expect(nextState.pointer).toBe(2);
  });

  it('wraps the pointer at the end of the corpus', () => {
    const state = { tokens, pointer: 2 };
    const { nextState } = nextToken(state, 1, () => 0);
    expect(nextState.pointer).toBe(0);
  });

  it('emits a random token and leaves the pointer when r >= coherence', () => {
    const state = { tokens, pointer: 0 };
    // First rng() = 0.9 (>= coherence), second rng() = 0.5 picks index 1.
    const values = [0.9, 0.5];
    const rng = () => values.shift();
    const { token, nextState } = nextToken(state, 0, rng);
    expect(token).toBe('beta');
    expect(nextState.pointer).toBe(0);
    expect(nextState).toBe(state);
  });

  it('never mutates its input state', () => {
    const state = { tokens, pointer: 0 };
    const frozen = Object.freeze({ ...state });
    expect(() => nextToken(frozen, 1, () => 0)).not.toThrow();
    expect(state.pointer).toBe(0);
  });

  it('handles an empty corpus gracefully', () => {
    const state = { tokens: [], pointer: 0 };
    const { token, nextState } = nextToken(state, 1, () => 0);
    expect(token).toBe('');
    expect(nextState).toBe(state);
  });
});
