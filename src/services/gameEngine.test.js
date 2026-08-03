import { describe, it, expect } from 'vitest';
import {
  costOf,
  canAfford,
  buyGenerator,
  buyGeneratorUpgrade,
  buyUpgrade,
  clickPowerOf,
  generatorMultiplier,
  generatorUpgradeCost,
  totalTps,
  tick,
  click,
} from './gameEngine.js';
import {
  GENERATORS,
  CLICK_POWER,
  MAX_GENERATOR_UPGRADE,
} from '../data/generators.js';

const AUTOCOMPLETE = GENERATORS[0]; // baseCost 15, baseTps 0.1
const CHATBOT = GENERATORS[1]; // baseCost 100, baseTps 1

describe('costOf', () => {
  it('returns baseCost when none are owned', () => {
    expect(costOf(AUTOCOMPLETE.baseCost, 0)).toBe(15);
  });

  it('escalates cost by 15% per owned unit, rounded', () => {
    // 15 * 1.15^1 = 17.25 -> 17
    expect(costOf(AUTOCOMPLETE.baseCost, 1)).toBe(17);
    // 100 * 1.15^2 = 132.25 -> 132
    expect(costOf(CHATBOT.baseCost, 2)).toBe(132);
  });
});

describe('canAfford', () => {
  it('is true when balance meets or exceeds cost', () => {
    expect(canAfford(15, 15)).toBe(true);
    expect(canAfford(20, 15)).toBe(true);
  });

  it('is false when balance is below cost', () => {
    expect(canAfford(14, 15)).toBe(false);
  });
});

describe('totalTps', () => {
  it('is zero when nothing is owned', () => {
    expect(totalTps({})).toBe(0);
  });

  it('sums owned counts times each baseTps', () => {
    // 3 autocomplete (0.1) + 2 chatbot (1) = 0.3 + 2 = 2.3
    expect(totalTps({ autocomplete: 3, chatbot: 2 })).toBeCloseTo(2.3);
  });

  it('ignores unknown generator ids', () => {
    expect(totalTps({ 'not-real': 5 })).toBe(0);
  });

  it('applies per-generator upgrade multipliers', () => {
    // 2 chatbot (1 tps) at level 2 => x4 => 8 tps.
    expect(totalTps({ chatbot: 2 }, { chatbot: 2 })).toBeCloseTo(8);
  });
});

describe('generatorMultiplier', () => {
  it('is 1 at level 0 and doubles each level', () => {
    expect(generatorMultiplier(0)).toBe(1);
    expect(generatorMultiplier(1)).toBe(2);
    expect(generatorMultiplier(MAX_GENERATOR_UPGRADE)).toBe(
      2 ** MAX_GENERATOR_UPGRADE,
    );
  });

  it('treats a missing level as 0', () => {
    expect(generatorMultiplier(undefined)).toBe(1);
  });
});

describe('generatorUpgradeCost', () => {
  it('is 15x baseCost for the first level', () => {
    expect(generatorUpgradeCost(100, 0)).toBe(1500);
  });

  it('grows 8x per level', () => {
    expect(generatorUpgradeCost(100, 1)).toBe(12000);
    expect(generatorUpgradeCost(100, 2)).toBe(96000);
  });
});

describe('buyGeneratorUpgrade', () => {
  it('deducts the cost and raises the level when affordable', () => {
    const state = { balance: 1500, owned: {}, generatorUpgrades: {} };
    const next = buyGeneratorUpgrade(state, 'chatbot');
    expect(next.balance).toBe(0);
    expect(next.generatorUpgrades.chatbot).toBe(1);
  });

  it('charges the escalated cost for later levels', () => {
    const state = { balance: 12000, owned: {}, generatorUpgrades: { chatbot: 1 } };
    const next = buyGeneratorUpgrade(state, 'chatbot');
    expect(next.balance).toBe(0);
    expect(next.generatorUpgrades.chatbot).toBe(2);
  });

  it('returns the state unchanged for an unknown generator id', () => {
    const state = { balance: 1e12, owned: {}, generatorUpgrades: {} };
    expect(buyGeneratorUpgrade(state, 'not-real')).toBe(state);
  });

  it('returns the state unchanged when already at max level', () => {
    const state = {
      balance: 1e12,
      owned: {},
      generatorUpgrades: { chatbot: MAX_GENERATOR_UPGRADE },
    };
    expect(buyGeneratorUpgrade(state, 'chatbot')).toBe(state);
  });

  it('returns the state unchanged when unaffordable', () => {
    const state = { balance: 1499, owned: {}, generatorUpgrades: {} };
    expect(buyGeneratorUpgrade(state, 'chatbot')).toBe(state);
  });

  it('does not mutate the input state', () => {
    const state = { balance: 1500, owned: {}, generatorUpgrades: {} };
    buyGeneratorUpgrade(state, 'chatbot');
    expect(state.balance).toBe(1500);
    expect(state.generatorUpgrades.chatbot).toBeUndefined();
  });
});

describe('click', () => {
  it('adds clickPower tokens to the balance', () => {
    const next = click({ balance: 0, owned: {} });
    expect(next.balance).toBe(CLICK_POWER);
  });

  it('does not mutate the input state', () => {
    const state = { balance: 5, owned: {} };
    click(state);
    expect(state.balance).toBe(5);
  });

  it('tracks lifetime earned and click count', () => {
    const next = click({ balance: 0, owned: {}, totalEarned: 0, clickCount: 0 });
    expect(next.totalEarned).toBe(CLICK_POWER);
    expect(next.clickCount).toBe(1);
  });

  it('adds the upgraded click power when upgrades are owned', () => {
    // reinforced-keycaps (x2) and mechanical-switches (x2) => power 4.
    const state = {
      balance: 0,
      owned: {},
      upgrades: { 'reinforced-keycaps': true, 'mechanical-switches': true },
    };
    expect(click(state).balance).toBe(4);
  });
});

describe('clickPowerOf', () => {
  it('is the base click power with no upgrades', () => {
    expect(clickPowerOf({ balance: 0, owned: {} })).toBe(CLICK_POWER);
  });

  it('multiplies each owned upgrade multiplier together', () => {
    // x2 * x3 = 6.
    const state = {
      upgrades: { 'reinforced-keycaps': true, 'predictive-autocomplete': true },
    };
    expect(clickPowerOf(state)).toBe(6);
  });

  it('adds a 2% share of total production to the base', () => {
    // base 1 + 2% of 100 tps (100 chatbot) = 1 + 2 = 3.
    const state = { balance: 0, owned: { chatbot: 100 } };
    expect(clickPowerOf(state)).toBeCloseTo(3);
  });

  it('applies the frenzy multiplier to the whole click power', () => {
    const state = { balance: 0, owned: {} };
    expect(clickPowerOf(state, 10)).toBe(CLICK_POWER * 10);
  });
});

describe('buyUpgrade', () => {
  it('deducts the cost and marks the upgrade owned when affordable', () => {
    const state = { balance: 500, owned: {}, upgrades: {} };
    const next = buyUpgrade(state, 'reinforced-keycaps');
    expect(next.balance).toBe(0);
    expect(next.upgrades['reinforced-keycaps']).toBe(true);
  });

  it('returns the state unchanged for an unknown upgrade id', () => {
    const state = { balance: 1000, owned: {}, upgrades: {} };
    expect(buyUpgrade(state, 'not-real')).toBe(state);
  });

  it('returns the state unchanged when already owned', () => {
    const state = {
      balance: 1000,
      owned: {},
      upgrades: { 'reinforced-keycaps': true },
    };
    expect(buyUpgrade(state, 'reinforced-keycaps')).toBe(state);
  });

  it('returns the state unchanged when the prerequisite is not owned', () => {
    const state = { balance: 1_000_000, owned: {}, upgrades: {} };
    expect(buyUpgrade(state, 'mechanical-switches')).toBe(state);
  });

  it('returns the state unchanged when unaffordable', () => {
    const state = { balance: 499, owned: {}, upgrades: {} };
    expect(buyUpgrade(state, 'reinforced-keycaps')).toBe(state);
  });

  it('allows the next tier once its prerequisite is owned', () => {
    const state = {
      balance: 10000,
      owned: {},
      upgrades: { 'reinforced-keycaps': true },
    };
    const next = buyUpgrade(state, 'mechanical-switches');
    expect(next.upgrades['mechanical-switches']).toBe(true);
    expect(next.balance).toBe(0);
  });

  it('does not mutate the input state', () => {
    const state = { balance: 500, owned: {}, upgrades: {} };
    buyUpgrade(state, 'reinforced-keycaps');
    expect(state.balance).toBe(500);
    expect(state.upgrades['reinforced-keycaps']).toBeUndefined();
  });
});

describe('buyGenerator', () => {
  it('deducts the cost and increments owned when affordable', () => {
    const state = { balance: 15, owned: {} };
    const next = buyGenerator(state, 'autocomplete');
    expect(next.balance).toBe(0);
    expect(next.owned.autocomplete).toBe(1);
  });

  it('charges the escalated cost for subsequent purchases', () => {
    const state = { balance: 17, owned: { autocomplete: 1 } };
    const next = buyGenerator(state, 'autocomplete');
    expect(next.balance).toBe(0);
    expect(next.owned.autocomplete).toBe(2);
  });

  it('returns the state unchanged when unaffordable', () => {
    const state = { balance: 14, owned: {} };
    const next = buyGenerator(state, 'autocomplete');
    expect(next).toBe(state);
  });

  it('returns the state unchanged for an unknown generator id', () => {
    const state = { balance: 1000, owned: {} };
    const next = buyGenerator(state, 'not-real');
    expect(next).toBe(state);
  });

  it('does not mutate the input state', () => {
    const state = { balance: 15, owned: {} };
    buyGenerator(state, 'autocomplete');
    expect(state.balance).toBe(15);
    expect(state.owned.autocomplete).toBeUndefined();
  });
});

describe('tick', () => {
  it('adds totalTps * elapsedSeconds to the balance', () => {
    const state = { balance: 0, owned: { chatbot: 2 } }; // 2 tps
    const next = tick(state, 0.5);
    expect(next.balance).toBeCloseTo(1);
  });

  it('leaves the balance unchanged when nothing is owned', () => {
    const state = { balance: 42, owned: {} };
    const next = tick(state, 1);
    expect(next.balance).toBe(42);
  });

  it('does not mutate the input state', () => {
    const state = { balance: 0, owned: { chatbot: 1 } };
    tick(state, 1);
    expect(state.balance).toBe(0);
  });

  it('tracks passively earned tokens in totalEarned', () => {
    const state = { balance: 0, owned: { chatbot: 2 }, totalEarned: 0 };
    const next = tick(state, 0.5); // 2 tps * 0.5s = 1
    expect(next.totalEarned).toBeCloseTo(1);
  });
});
