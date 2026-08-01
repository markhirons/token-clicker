import { describe, it, expect } from 'vitest';
import {
  progressionRatio,
  progressionStage,
  accentVars,
} from './progression.js';
import { MASCOT_FRAMES } from '../data/mascot.js';

describe('progressionRatio', () => {
  it('is 0 at zero or negative tps', () => {
    expect(progressionRatio(0)).toBe(0);
    expect(progressionRatio(-100)).toBe(0);
  });

  it('is monotonic non-decreasing in tps', () => {
    const samples = [0, 1, 10, 1_000, 100_000, 10_000_000, 1e8];
    const ratios = samples.map(progressionRatio);
    for (let i = 1; i < ratios.length; i += 1) {
      expect(ratios[i]).toBeGreaterThanOrEqual(ratios[i - 1]);
    }
  });

  it('is clamped to the 0..1 range', () => {
    expect(progressionRatio(1e8)).toBe(1);
    expect(progressionRatio(1e40)).toBe(1);
  });
});

describe('progressionStage', () => {
  it('starts at the first frame with no production', () => {
    expect(progressionStage(0)).toBe(0);
  });

  it('reaches the final frame at max production', () => {
    expect(progressionStage(1e8)).toBe(MASCOT_FRAMES.length - 1);
    expect(progressionStage(1e40)).toBe(MASCOT_FRAMES.length - 1);
  });

  it('is monotonic and stays within bounds', () => {
    const samples = [0, 5, 50, 5_000, 500_000, 5_000_000, 1e8];
    const stages = samples.map(progressionStage);
    for (let i = 0; i < stages.length; i += 1) {
      expect(stages[i]).toBeGreaterThanOrEqual(0);
      expect(stages[i]).toBeLessThan(MASCOT_FRAMES.length);
      if (i > 0) expect(stages[i]).toBeGreaterThanOrEqual(stages[i - 1]);
    }
  });
});

describe('accentVars', () => {
  it('is green (#33ff66) at zero production', () => {
    expect(accentVars(0)).toEqual({
      '--accent-h': '135',
      '--accent-s': '100%',
      '--accent-l': '60%',
    });
  });

  it('turns red and white-hot at max production', () => {
    const vars = accentVars(1e8);
    expect(vars['--accent-h']).toBe('0');
    expect(Number.parseInt(vars['--accent-l'], 10)).toBeGreaterThan(60);
  });

  it('has a non-increasing hue as tps rises', () => {
    const samples = [0, 10, 1_000, 100_000, 10_000_000, 1e8];
    const hues = samples.map((tps) => Number(accentVars(tps)['--accent-h']));
    for (let i = 1; i < hues.length; i += 1) {
      expect(hues[i]).toBeLessThanOrEqual(hues[i - 1]);
    }
  });
});
