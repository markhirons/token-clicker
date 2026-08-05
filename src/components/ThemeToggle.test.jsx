import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import ThemeToggle from './ThemeToggle.jsx';
import { setTheme, getTheme } from '../services/theme.js';

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear();
    setTheme('dark');
  });

  it('renders a control to switch to light theme when dark', () => {
    render(<ThemeToggle />);
    expect(
      screen.getByRole('button', { name: /switch to light theme/i }),
    ).toBeInTheDocument();
  });

  it('toggles the theme preference when clicked', async () => {
    render(<ThemeToggle />);
    await userEvent.click(
      screen.getByRole('button', { name: /switch to light theme/i }),
    );
    expect(getTheme()).toBe('light');
    expect(
      screen.getByRole('button', { name: /switch to dark theme/i }),
    ).toBeInTheDocument();
  });
});
