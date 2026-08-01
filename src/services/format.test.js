import { describe, it, expect } from 'vitest';
import { formatNumber, formatFull } from './format.js';

describe('formatNumber', () => {
  it('shows whole numbers under 1000 in full with separators', () => {
    expect(formatNumber(0)).toBe('0');
    expect(formatNumber(15)).toBe('15');
    expect(formatNumber(999)).toBe('999');
  });

  it('keeps one decimal for fractions under 1000', () => {
    expect(formatNumber(0.1)).toBe('0.1');
    expect(formatNumber(12.34)).toBe('12.3');
  });

  it('abbreviates thousands with a K suffix', () => {
    expect(formatNumber(1000)).toBe('1K');
    expect(formatNumber(1200)).toBe('1.2K');
    expect(formatNumber(15000)).toBe('15K');
  });

  it('abbreviates millions, billions and trillions', () => {
    expect(formatNumber(3_400_000)).toBe('3.4M');
    expect(formatNumber(5_100_000_000)).toBe('5.1B');
    expect(formatNumber(1_000_000_000_000)).toBe('1T');
  });

  it('handles very large magnitudes', () => {
    expect(formatNumber(1e15)).toBe('1Qa');
    expect(formatNumber(2.5e18)).toBe('2.5Qi');
  });

  it('falls back to "0" for non-finite values', () => {
    expect(formatNumber(Infinity)).toBe('0');
    expect(formatNumber(NaN)).toBe('0');
  });
});

describe('formatFull', () => {
  it('shows whole numbers under a billion in full with separators', () => {
    expect(formatFull(15)).toBe('15');
    expect(formatFull(12_345)).toBe('12,345');
    expect(formatFull(3_400_000)).toBe('3,400,000');
    expect(formatFull(999_999_999)).toBe('999,999,999');
  });

  it('keeps one decimal for fractions under a billion', () => {
    expect(formatFull(0.1)).toBe('0.1');
    expect(formatFull(12.34)).toBe('12.3');
  });

  it('abbreviates at a billion and beyond', () => {
    expect(formatFull(1_000_000_000)).toBe('1B');
    expect(formatFull(5_100_000_000)).toBe('5.1B');
    expect(formatFull(1_000_000_000_000)).toBe('1T');
  });

  it('falls back to "0" for non-finite values', () => {
    expect(formatFull(Infinity)).toBe('0');
    expect(formatFull(NaN)).toBe('0');
  });
});
