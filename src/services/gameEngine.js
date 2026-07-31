// Pure game logic — no React, no DOM, no localStorage.
// State shape: { balance: number, owned: { [generatorId]: count } }.
// All functions return new values and never mutate their arguments.
import { GENERATORS, COST_MULTIPLIER, CLICK_POWER } from '../data/generators.js';

// Fast lookup of a generator definition by id.
const GENERATORS_BY_ID = new Map(GENERATORS.map((g) => [g.id, g]));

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

// Add one manual click's worth of tokens.
export function click(state) {
  return { ...state, balance: state.balance + CLICK_POWER };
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
  return { ...state, balance: state.balance + gained };
}
