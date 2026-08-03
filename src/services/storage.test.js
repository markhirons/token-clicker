import { describe, it, expect, beforeEach } from 'vitest';
import {
  freshState,
  loadState,
  saveState,
  resetState,
} from './storage.js';

const STORAGE_KEY = 'ai-token-clicker/save';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('freshState', () => {
    it('returns a zeroed game with nothing owned', () => {
      expect(freshState()).toEqual({
        balance: 0,
        owned: {},
        generatorUpgrades: {},
        upgrades: {},
        achievements: {},
        totalEarned: 0,
        clickCount: 0,
      });
    });

    it('returns a new object each call (no shared reference)', () => {
      expect(freshState()).not.toBe(freshState());
    });
  });

  describe('loadState', () => {
    it('returns a fresh state when nothing is stored', () => {
      expect(loadState()).toEqual(freshState());
    });

    it('returns the persisted state when a valid save exists', () => {
      const state = {
        balance: 42,
        owned: { chatbot: 3 },
        generatorUpgrades: { chatbot: 2 },
        upgrades: { 'reinforced-keycaps': true },
        achievements: { 'hello-world': 123 },
        totalEarned: 900,
        clickCount: 12,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      expect(loadState()).toEqual(state);
    });

    it('normalizes an older save that is missing the newer fields', () => {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ balance: 42, owned: { chatbot: 3 } }),
      );
      expect(loadState()).toEqual({
        ...freshState(),
        balance: 42,
        owned: { chatbot: 3 },
      });
    });

    it('falls back to fresh state on corrupt JSON', () => {
      localStorage.setItem(STORAGE_KEY, '{not valid json');
      expect(loadState()).toEqual(freshState());
    });

    it('falls back to fresh state on a malformed shape', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ balance: 'lots' }));
      expect(loadState()).toEqual(freshState());
    });
  });

  describe('saveState', () => {
    it('persists state that loadState can read back', () => {
      const state = {
        balance: 100,
        owned: { autocomplete: 1 },
        generatorUpgrades: {},
        upgrades: {},
        achievements: {},
        totalEarned: 100,
        clickCount: 0,
      };
      saveState(state);
      expect(loadState()).toEqual(state);
    });
  });

  describe('resetState', () => {
    it('clears the save and returns a fresh state', () => {
      saveState({ balance: 500, owned: { agi: 1 } });
      const result = resetState();
      expect(result).toEqual(freshState());
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    });
  });
});
