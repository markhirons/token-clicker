// Pure game logic — no React, no DOM, no localStorage.
// State shape: { balance, owned, generatorUpgrades, upgrades, achievements, totalEarned, clickCount }.
// All functions return new values and never mutate their arguments.
import {
  GENERATORS,
  COST_MULTIPLIER,
  CLICK_POWER,
  TPS_CLICK_FRACTION,
  MAX_GENERATOR_UPGRADE,
  GENERATOR_UPGRADE_MULTIPLIER,
  GENERATOR_UPGRADE_BASE_FACTOR,
  GENERATOR_UPGRADE_GROWTH,
} from '../data/generators.js';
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

// Output multiplier a generator gets from its purchased upgrade level.
export function generatorMultiplier(level) {
  return GENERATOR_UPGRADE_MULTIPLIER ** (level ?? 0);
}

// Cost of the next per-generator upgrade at the given current level.
export function generatorUpgradeCost(baseCost, level) {
  return Math.round(
    baseCost * GENERATOR_UPGRADE_BASE_FACTOR * GENERATOR_UPGRADE_GROWTH ** level,
  );
}

// Total tokens/sec produced by every owned generator, including upgrade boosts.
export function totalTps(owned, generatorUpgrades = {}) {
  return Object.entries(owned).reduce((sum, [id, count]) => {
    const generator = GENERATORS_BY_ID.get(id);
    if (!generator) return sum;
    const level = generatorUpgrades[id] ?? 0;
    return sum + generator.baseTps * count * generatorMultiplier(level);
  }, 0);
}

// Current tokens per manual click: base power times every owned upgrade's
// multiplier, plus a small share of total production, times any active frenzy.
export function clickPowerOf(state, frenzyMultiplier = 1) {
  const purchased = state.upgrades ?? {};
  const base = UPGRADES.reduce(
    (power, upgrade) =>
      purchased[upgrade.id] ? power * upgrade.multiplier : power,
    CLICK_POWER,
  );
  const tps = totalTps(state.owned ?? {}, state.generatorUpgrades ?? {});
  return (base + tps * TPS_CLICK_FRACTION) * frenzyMultiplier;
}

// Add one manual click's worth of tokens and track lifetime totals.
export function click(state, frenzyMultiplier = 1) {
  const gained = clickPowerOf(state, frenzyMultiplier);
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

// Buy one upgrade level for a generator. Returns the same state reference when
// the id is unknown, it is already maxed, or the player cannot afford it.
export function buyGeneratorUpgrade(state, generatorId) {
  const generator = GENERATORS_BY_ID.get(generatorId);
  if (!generator) return state;

  const levels = state.generatorUpgrades ?? {};
  const level = levels[generatorId] ?? 0;
  if (level >= MAX_GENERATOR_UPGRADE) return state;

  const cost = generatorUpgradeCost(generator.baseCost, level);
  if (!canAfford(state.balance, cost)) return state;

  return {
    ...state,
    balance: state.balance - cost,
    generatorUpgrades: { ...levels, [generatorId]: level + 1 },
  };
}

// Advance the game by elapsedSeconds of passive production.
export function tick(state, elapsedSeconds) {
  const gained =
    totalTps(state.owned, state.generatorUpgrades ?? {}) * elapsedSeconds;
  if (gained === 0) return state;
  return {
    ...state,
    balance: state.balance + gained,
    totalEarned: (state.totalEarned ?? 0) + gained,
  };
}
