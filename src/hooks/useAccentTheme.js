import { useEffect } from 'react';
import { accentVars } from '../services/progression.js';

// Writes the tps-driven accent colour to the document root so every element
// (keycap, header, terminal background, mascot) shares one ramping theme.
export function useAccentTheme(tps) {
  useEffect(() => {
    const root = document.documentElement;
    const vars = accentVars(tps);
    for (const [name, value] of Object.entries(vars)) {
      root.style.setProperty(name, value);
    }
  }, [tps]);
}
