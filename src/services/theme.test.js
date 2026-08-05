import { describe, it, expect, beforeEach } from 'vitest';
import { getTheme, setTheme, toggleTheme } from './theme.js';

describe('theme preference', () => {
  beforeEach(() => {
    localStorage.clear();
    setTheme('dark');
  });

  it('defaults to dark', () => {
    expect(getTheme()).toBe('dark');
  });

  it('setTheme stores and returns the theme, and reflects it on the root', () => {
    expect(setTheme('light')).toBe('light');
    expect(getTheme()).toBe('light');
    expect(localStorage.getItem('ai-token-clicker/theme')).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('coerces unknown values to dark', () => {
    expect(setTheme('purple')).toBe('dark');
    expect(getTheme()).toBe('dark');
  });

  it('toggleTheme flips between light and dark', () => {
    expect(toggleTheme()).toBe('light');
    expect(toggleTheme()).toBe('dark');
  });
});
