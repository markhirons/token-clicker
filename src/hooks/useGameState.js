import { useCallback, useEffect, useRef, useState } from 'react';
import { GENERATORS } from '../data/generators.js';
import {
  buyGenerator,
  click,
  costOf,
  totalTps,
} from '../services/gameEngine.js';
import { loadState, saveState, resetState } from '../services/storage.js';

const TICK_MS = 100; // passive-production loop interval
const AUTOSAVE_MS = 5000; // how often we persist to localStorage

// Owns all game state, runs the passive-production loop, and persists progress.
// Components stay presentational and drive the game through the handlers below.
export function useGameState() {
  const [state, setState] = useState(loadState);

  // Latest state for effects that run outside React's render cycle
  // (autosave interval, unload handler) without re-subscribing each change.
  const stateRef = useRef(state);
  stateRef.current = state;

  // Passive production: add totalTps * elapsedSeconds every tick.
  useEffect(() => {
    let lastTime = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const elapsedSeconds = (now - lastTime) / 1000;
      lastTime = now;
      setState((prev) => {
        const gained = totalTps(prev.owned) * elapsedSeconds;
        if (gained === 0) return prev;
        return { ...prev, balance: prev.balance + gained };
      });
    }, TICK_MS);
    return () => clearInterval(id);
  }, []);

  // Autosave periodically and once more on unload.
  useEffect(() => {
    const id = setInterval(() => saveState(stateRef.current), AUTOSAVE_MS);
    const handleUnload = () => saveState(stateRef.current);
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      clearInterval(id);
      window.removeEventListener('beforeunload', handleUnload);
      saveState(stateRef.current);
    };
  }, []);

  const onClick = useCallback(() => setState((prev) => click(prev)), []);

  const onBuy = useCallback(
    (generatorId) => setState((prev) => buyGenerator(prev, generatorId)),
    [],
  );

  const onReset = useCallback(() => setState(resetState()), []);

  const tps = totalTps(state.owned);

  // Per-generator view data the UI needs (owned count + next cost).
  const generators = GENERATORS.map((generator) => {
    const owned = state.owned[generator.id] ?? 0;
    return { ...generator, owned, cost: costOf(generator.baseCost, owned) };
  });

  return {
    balance: state.balance,
    tps,
    generators,
    onClick,
    onBuy,
    onReset,
  };
}
