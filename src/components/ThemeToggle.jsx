import { useState } from 'react';
import { getTheme, toggleTheme } from '../services/theme.js';

// Small toggle to switch between light and dark themes. Preference persists.
export default function ThemeToggle() {
  const [theme, setTheme] = useState(getTheme());
  const handleToggle = () => setTheme(toggleTheme());
  const isLight = theme === 'light';
  const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleToggle}
      aria-pressed={isLight}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{isLight ? '🌙' : '☀️'}</span>
    </button>
  );
}
