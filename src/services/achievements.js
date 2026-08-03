// Achievement evaluation — pure logic, no React/DOM/localStorage.
// checkAchievements(state) unlocks any newly-met achievements and reports them
// so the UI can surface toasts. Already-unlocked achievements are never re-fired.
import { ACHIEVEMENTS } from '../data/achievements.js';
import { GENERATORS, MAX_GENERATOR_UPGRADE } from '../data/generators.js';
import { totalTps } from './gameEngine.js';

// True when the given trigger's condition is satisfied by the current state.
function isTriggered(trigger, state) {
  const owned = state.owned ?? {};
  const levels = state.generatorUpgrades ?? {};
  switch (trigger.type) {
    case 'totalEarned':
      return (state.totalEarned ?? 0) >= trigger.value;
    case 'clickCount':
      return (state.clickCount ?? 0) >= trigger.value;
    case 'totalTps':
      return totalTps(owned, levels) >= trigger.value;
    case 'generatorsOwnedTotal':
      return Object.values(owned).reduce((sum, n) => sum + n, 0) >= trigger.value;
    case 'generatorOwnedAny':
      return Object.values(owned).some((n) => n >= trigger.value);
    case 'generatorOwned':
      return (owned[trigger.id] ?? 0) >= trigger.value;
    case 'ownAllGenerators':
      return GENERATORS.every((g) => (owned[g.id] ?? 0) >= 1);
    case 'generatorUpgradeAny':
      return Object.values(levels).some((level) => level >= trigger.value);
    case 'generatorMaxedAny':
      return Object.values(levels).some(
        (level) => level >= MAX_GENERATOR_UPGRADE,
      );
    case 'allGeneratorsMaxed':
      return GENERATORS.every((g) => (levels[g.id] ?? 0) >= MAX_GENERATOR_UPGRADE);
    default:
      return false;
  }
}

// Unlock every newly-met achievement. Returns the same state reference (and an
// empty list) when nothing new unlocked, so callers can skip needless updates.
export function checkAchievements(state) {
  const unlockedMap = state.achievements ?? {};
  const newlyUnlocked = [];
  let nextMap = unlockedMap;

  for (const achievement of ACHIEVEMENTS) {
    if (unlockedMap[achievement.id]) continue;
    if (!isTriggered(achievement.trigger, state)) continue;
    if (nextMap === unlockedMap) nextMap = { ...unlockedMap };
    nextMap[achievement.id] = Date.now();
    newlyUnlocked.push(achievement.id);
  }

  if (newlyUnlocked.length === 0) return { state, unlocked: [] };
  return { state: { ...state, achievements: nextMap }, unlocked: newlyUnlocked };
}
