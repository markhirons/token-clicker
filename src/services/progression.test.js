import { describe, it, expect } from 'vitest';
import {
  progressionRatio,
  singularityPhase,
  accentHsl,
  accentVars,
} from './progression.js';
import { PHASES } from '../data/singularity.js';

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

describe('singularityPhase', () => {
  it('starts at the first phase with no production', () => {
    const { index, blend } = singularityPhase(0);
    expect(index).toBe(0);
    expect(blend).toBe(0);
  });

  it('reaches the final phase at max production', () => {
    expect(singularityPhase(1e8).index).toBe(PHASES.length - 1);
    expect(singularityPhase(1e40).index).toBe(PHASES.length - 1);
  });

  it('is monotonic and stays within bounds', () => {
    const samples = [0, 5, 50, 5_000, 500_000, 5_000_000, 1e8];
    const indices = samples.map((tps) => singularityPhase(tps).index);
    for (let i = 0; i < indices.length; i += 1) {
      expect(indices[i]).toBeGreaterThanOrEqual(0);
      expect(indices[i]).toBeLessThan(PHASES.length);
      if (i > 0) expect(indices[i]).toBeGreaterThanOrEqual(indices[i - 1]);
    }
  });

  it('reports a 0..1 blend within the current band', () => {
    const samples = [0, 5, 50, 5_000, 500_000, 5_000_000, 1e8];
    for (const tps of samples) {
      const { blend } = singularityPhase(tps);
      expect(blend).toBeGreaterThanOrEqual(0);
      expect(blend).toBeLessThanOrEqual(1);
    }
  });
});

describe('accentHsl', () => {
  it('is green (135 100% 60%) at zero production', () => {
    expect(accentHsl(0)).toEqual({ h: 135, s: 100, l: 60 });
  });

  it('turns red and white-hot at max production', () => {
    const { h, l } = accentHsl(1e8);
    expect(h).toBe(0);
    expect(l).toBeGreaterThan(60);
  });

  it('has a non-increasing hue as tps rises', () => {
    const samples = [0, 10, 1_000, 100_000, 10_000_000, 1e8];
    const hues = samples.map((tps) => accentHsl(tps).h);
    for (let i = 1; i < hues.length; i += 1) {
      expect(hues[i]).toBeLessThanOrEqual(hues[i - 1]);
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
});
