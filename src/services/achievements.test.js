import { describe, it, expect } from 'vitest';
import { checkAchievements } from './achievements.js';
import { freshState } from './storage.js';

// Build a state on top of a fresh game so every field is present.
function stateWith(overrides) {
  return { ...freshState(), ...overrides };
}

describe('checkAchievements', () => {
  it('unlocks nothing and keeps the same reference for a fresh game', () => {
    const state = freshState();
    const result = checkAchievements(state);
    expect(result.unlocked).toEqual([]);
    expect(result.state).toBe(state);
  });

  it('unlocks a totalEarned milestone once its threshold is reached', () => {
    const result = checkAchievements(stateWith({ totalEarned: 1 }));
    expect(result.unlocked).toContain('hello-world');
    expect(result.state.achievements['hello-world']).toEqual(expect.any(Number));
  });

  it('unlocks a clickCount milestone', () => {
    const result = checkAchievements(stateWith({ clickCount: 100 }));
    expect(result.unlocked).toContain('button-masher');
  });

  it('unlocks a totalTps milestone from owned generators', () => {
    // llm-chatbot produces 7800 tps each, clearing the 100 and 10K checks.
    const result = checkAchievements(stateWith({ owned: { 'llm-chatbot': 2 } }));
    expect(result.unlocked).toContain('idle-hands');
    expect(result.unlocked).toContain('automation-nation');
  });

  it('unlocks generator-ownership milestones', () => {
    const result = checkAchievements(stateWith({ owned: { agi: 1 } }));
    expect(result.unlocked).toContain('first-hire');
    expect(result.unlocked).toContain('it-thinks');
  });

  it('unlocks Full Stack only when one of every generator is owned', () => {
    const partial = checkAchievements(stateWith({ owned: { agi: 1 } }));
    expect(partial.unlocked).not.toContain('full-stack');

    const all = {};
    for (const id of [
      'autocomplete',
      'chatbot',
      'spam-filter',
      'image-recognizer',
      'voice-assistant',
      'translation-engine',
      'llm-chatbot',
      'code-copilot',
      'ai-agent',
      'agi',
      'superintelligence',
    ]) {
      all[id] = 1;
    }
    const complete = checkAchievements(stateWith({ owned: all }));
    expect(complete.unlocked).toContain('full-stack');
  });

  it('unlocks upgrade milestones from purchased upgrades', () => {
    const result = checkAchievements(
      stateWith({ upgrades: { 'reinforced-keycaps': true } }),
    );
    expect(result.unlocked).toContain('overclocked');
    expect(result.unlocked).not.toContain('cybernetic');
  });

  it('never re-unlocks an already-unlocked achievement', () => {
    const first = checkAchievements(stateWith({ totalEarned: 1 }));
    const second = checkAchievements(first.state);
    expect(second.unlocked).toEqual([]);
    expect(second.state).toBe(first.state);
  });

  it('does not mutate the input state', () => {
    const state = stateWith({ totalEarned: 1 });
    checkAchievements(state);
    expect(state.achievements).toEqual({});
  });
});
