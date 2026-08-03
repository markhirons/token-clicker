import { describe, it, expect } from 'vitest';
import {
  FRENZY_MS,
  frenzyEndTime,
  goldenUnlocked,
  isFrenzyActive,
  rollSpawnDelay,
  GOLDEN_TIER_THRESHOLD,
} from './frenzy.js';

describe('goldenUnlocked', () => {
  it('is false when no mid-tier generator is owned', () => {
    const generators = [
      { owned: 5 },
      { owned: 3 },
      { owned: 0 },
      { owned: 0 },
      { owned: 0 },
    ];
    expect(goldenUnlocked(generators)).toBe(false);
  });

  it('is true once a generator at the threshold tier is owned', () => {
    const generators = Array.from({ length: 6 }, () => ({ owned: 0 }));
    generators[GOLDEN_TIER_THRESHOLD].owned = 1;
    expect(goldenUnlocked(generators)).toBe(true);
  });

  it('treats a missing owned count as zero', () => {
    expect(goldenUnlocked([{}, {}, {}, {}, {}])).toBe(false);
  });
});

describe('rollSpawnDelay', () => {
  it('centers on the mean and never fires instantly', () => {
    expect(rollSpawnDelay(() => 0.5)).toBe(180000);
    expect(rollSpawnDelay(() => 0)).toBeGreaterThanOrEqual(30000);
    expect(rollSpawnDelay(() => 1)).toBeGreaterThan(180000);
  });
});

describe('isFrenzyActive', () => {
  it('is true only before the deadline', () => {
    expect(isFrenzyActive(1000, 500)).toBe(true);
    expect(isFrenzyActive(1000, 1000)).toBe(false);
    expect(isFrenzyActive(1000, 1500)).toBe(false);
  });

  it('is false when no frenzy has been started', () => {
    expect(isFrenzyActive(0, 500)).toBe(false);
    expect(isFrenzyActive(undefined, 500)).toBe(false);
  });
});

describe('frenzyEndTime', () => {
  it('is the given time plus the frenzy duration', () => {
    expect(frenzyEndTime(1000)).toBe(1000 + FRENZY_MS);
  });
});
