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

  it('unlocks per-generator upgrade milestones', () => {
    const first = checkAchievements(
      stateWith({ generatorUpgrades: { chatbot: 1 } }),
    );
    expect(first.unlocked).toContain('fine-tuning');
    expect(first.unlocked).not.toContain('maxed-out');

    const maxed = checkAchievements(
      stateWith({ generatorUpgrades: { chatbot: 5 } }),
    );
    expect(maxed.unlocked).toContain('maxed-out');
    expect(maxed.unlocked).not.toContain('fully-optimized');
  });

  it('unlocks Fully Optimized only when every generator is maxed', () => {
    const partial = checkAchievements(
      stateWith({ generatorUpgrades: { chatbot: 5 } }),
    );
    expect(partial.unlocked).not.toContain('fully-optimized');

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
      all[id] = 5;
    }
    const complete = checkAchievements(stateWith({ generatorUpgrades: all }));
    expect(complete.unlocked).toContain('fully-optimized');
  });

  it('counts generator-upgrade multipliers toward totalTps milestones', () => {
    // spam-filter alone produces 8 tps each; three of them is 24 tps, short of
    // the 100 tps 'idle-hands' check. Upgrading to level 4 (16x) clears it.
    const unupgraded = checkAchievements(stateWith({ owned: { 'spam-filter': 3 } }));
    expect(unupgraded.unlocked).not.toContain('idle-hands');

    const upgraded = checkAchievements(
      stateWith({
        owned: { 'spam-filter': 3 },
        generatorUpgrades: { 'spam-filter': 4 },
      }),
    );
    expect(upgraded.unlocked).toContain('idle-hands');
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
