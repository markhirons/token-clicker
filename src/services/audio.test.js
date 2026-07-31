import { describe, it, expect, beforeEach } from 'vitest';
import { isAudioMuted, setAudioMuted, toggleAudioMuted } from './audio.js';

describe('audio preference', () => {
  beforeEach(() => {
    localStorage.clear();
    setAudioMuted(false);
  });

  it('defaults to unmuted', () => {
    expect(isAudioMuted()).toBe(false);
  });

  it('setAudioMuted stores and returns the boolean value', () => {
    expect(setAudioMuted(true)).toBe(true);
    expect(isAudioMuted()).toBe(true);
    expect(localStorage.getItem('ai-token-clicker/muted')).toBe('true');
  });

  it('coerces truthy/falsy inputs to booleans', () => {
    expect(setAudioMuted(1)).toBe(true);
    expect(setAudioMuted(0)).toBe(false);
  });

  it('toggleAudioMuted flips the current state', () => {
    expect(toggleAudioMuted()).toBe(true);
    expect(toggleAudioMuted()).toBe(false);
  });
});
