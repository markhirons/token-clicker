// Pure game logic — no React, no DOM, no localStorage.
// State shape: { balance, owned, upgrades, achievements, totalEarned, clickCount }.
// All functions return new values and never mutate their arguments.
import { GENERATORS, COST_MULTIPLIER, CLICK_POWER } from '../data/generators.js';
import { UPGRADES } from '../data/upgrades.js';

// Fast lookup of definitions by id.
const GENERATORS_BY_ID = new Map(GENERATORS.map((g) => [g.id, g]));
const UPGRADES_BY_ID = new Map(UPGRADES.map((u) => [u.id, u]));

// Cost of the next unit given how many are already owned.
export function costOf(baseCost, owned) {
  return Math.round(baseCost * COST_MULTIPLIER ** owned);
}

export function canAfford(balance, cost) {
  return balance >= cost;
}

// Total tokens/sec produced by every owned generator.
export function totalTps(owned) {
  return Object.entries(owned).reduce((sum, [id, count]) => {
    const generator = GENERATORS_BY_ID.get(id);
    return generator ? sum + generator.baseTps * count : sum;
  }, 0);
}

// Current tokens per manual click: base power times every owned upgrade's multiplier.
export function clickPowerOf(state) {
  const purchased = state.upgrades ?? {};
  return UPGRADES.reduce(
    (power, upgrade) =>
      purchased[upgrade.id] ? power * upgrade.multiplier : power,
    CLICK_POWER,
  );
}

// Add one manual click's worth of tokens and track lifetime totals.
export function click(state) {
  const gained = clickPowerOf(state);
  return {
    ...state,
    balance: state.balance + gained,
    totalEarned: (state.totalEarned ?? 0) + gained,
    clickCount: (state.clickCount ?? 0) + 1,
  };
}

// Buy one click-power upgrade. Returns the same state reference when the id is
// unknown, it is already owned, its prerequisite is unmet, or it is unaffordable.
export function buyUpgrade(state, upgradeId) {
  const upgrade = UPGRADES_BY_ID.get(upgradeId);
  if (!upgrade) return state;

  const purchased = state.upgrades ?? {};
  if (purchased[upgradeId]) return state;
  if (upgrade.requires && !purchased[upgrade.requires]) return state;
  if (!canAfford(state.balance, upgrade.cost)) return state;

  return {
    ...state,
    balance: state.balance - upgrade.cost,
    upgrades: { ...purchased, [upgradeId]: true },
  };
}

// Buy one unit of a generator. Returns the same state reference when the id is
// unknown or the player cannot afford it, so callers can skip needless updates.
export function buyGenerator(state, generatorId) {
  const generator = GENERATORS_BY_ID.get(generatorId);
  if (!generator) return state;

  const owned = state.owned[generatorId] ?? 0;
  const cost = costOf(generator.baseCost, owned);
  if (!canAfford(state.balance, cost)) return state;

  return {
    ...state,
    balance: state.balance - cost,
    owned: { ...state.owned, [generatorId]: owned + 1 },
  };
}

// Advance the game by elapsedSeconds of passive production.
export function tick(state, elapsedSeconds) {
  const gained = totalTps(state.owned) * elapsedSeconds;
  if (gained === 0) return state;
  return {
    ...state,
    balance: state.balance + gained,
    totalEarned: (state.totalEarned ?? 0) + gained,
  };
}
