import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import AudioToggle from './AudioToggle.jsx';
import { setAudioMuted, isAudioMuted } from '../services/audio.js';

describe('AudioToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    setAudioMuted(false);
  });

  it('renders a control to disable sound when unmuted', () => {
    render(<AudioToggle />);
    expect(
      screen.getByRole('button', { name: /disable sound/i }),
    ).toBeInTheDocument();
  });

  it('toggles the mute preference when clicked', async () => {
    render(<AudioToggle />);
    await userEvent.click(
      screen.getByRole('button', { name: /disable sound/i }),
    );
    expect(isAudioMuted()).toBe(true);
    expect(
      screen.getByRole('button', { name: /enable sound/i }),
    ).toBeInTheDocument();
  });
});
