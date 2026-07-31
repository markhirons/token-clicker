import { describe, it, expect } from 'vitest';
import { GENERATORS } from '../data/generators.js';
import {
  addTokens,
  grantGenerator,
  setOwned,
  presetOwnUpTo,
  maxAll,
} from './devTools.js';

const baseState = () => ({ balance: 0, owned: {} });

describe('addTokens', () => {
  it('adds a positive amount to the balance', () => {
    expect(addTokens({ balance: 10, owned: {} }, 1000).balance).toBe(1010);
  });

  it('ignores non-positive or invalid amounts', () => {
    const state = baseState();
    expect(addTokens(state, 0)).toBe(state);
    expect(addTokens(state, -5)).toBe(state);
    expect(addTokens(state, NaN)).toBe(state);
  });

  it('does not mutate its input', () => {
    const state = { balance: 5, owned: {} };
    addTokens(state, 100);
    expect(state.balance).toBe(5);
  });
});

describe('grantGenerator', () => {
  it('adds one unit for free without touching the balance', () => {
    const next = grantGenerator({ balance: 42, owned: {} }, 'chatbot');
    expect(next.owned.chatbot).toBe(1);
    expect(next.balance).toBe(42);
  });

  it('increments an already-owned generator', () => {
    const next = grantGenerator({ balance: 0, owned: { chatbot: 3 } }, 'chatbot');
    expect(next.owned.chatbot).toBe(4);
  });

  it('does not mutate its input', () => {
    const state = { balance: 0, owned: { chatbot: 1 } };
    grantGenerator(state, 'chatbot');
    expect(state.owned.chatbot).toBe(1);
  });
});

describe('setOwned', () => {
  it('sets the owned count directly', () => {
    expect(setOwned(baseState(), 'agi', 7).owned.agi).toBe(7);
  });

  it('clamps to a non-negative integer', () => {
    expect(setOwned(baseState(), 'agi', -3).owned.agi).toBe(0);
    expect(setOwned(baseState(), 'agi', 2.9).owned.agi).toBe(2);
  });

  it('ignores non-finite counts', () => {
    const state = baseState();
    expect(setOwned(state, 'agi', Infinity)).toBe(state);
  });

  it('does not mutate its input', () => {
    const state = { balance: 0, owned: { agi: 1 } };
    setOwned(state, 'agi', 9);
    expect(state.owned.agi).toBe(1);
  });
});

describe('presetOwnUpTo', () => {
  it('owns one of every generator up to the given tier index', () => {
    const next = presetOwnUpTo(baseState(), 2);
    expect(next.owned[GENERATORS[0].id]).toBe(1);
    expect(next.owned[GENERATORS[1].id]).toBe(1);
    expect(next.owned[GENERATORS[2].id]).toBe(1);
    expect(next.owned[GENERATORS[3].id]).toBeUndefined();
  });

  it('owns every generator when the top tier is selected', () => {
    const next = presetOwnUpTo(baseState(), GENERATORS.length - 1);
    GENERATORS.forEach((g) => expect(next.owned[g.id]).toBe(1));
  });

  it('leaves higher existing counts untouched', () => {
    const next = presetOwnUpTo({ balance: 0, owned: { [GENERATORS[0].id]: 5 } }, 1);
    expect(next.owned[GENERATORS[0].id]).toBe(5);
    expect(next.owned[GENERATORS[1].id]).toBe(1);
  });

  it('does not mutate its input', () => {
    const state = baseState();
    presetOwnUpTo(state, 3);
    expect(state.owned).toEqual({});
  });
});

describe('maxAll', () => {
  it('grants a huge balance and many of every generator', () => {
    const next = maxAll(baseState());
    expect(next.balance).toBeGreaterThan(1e12);
    GENERATORS.forEach((g) => expect(next.owned[g.id]).toBeGreaterThan(0));
  });

  it('does not mutate its input', () => {
    const state = baseState();
    maxAll(state);
    expect(state.balance).toBe(0);
    expect(state.owned).toEqual({});
  });
});
