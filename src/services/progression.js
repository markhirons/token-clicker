// Pure logic mapping token production (tps) to a visual progression signal.
// No React, no DOM. Drives the singularity phase and the accent-colour ramp.
import { PHASES } from '../data/singularity.js';

// tps at which progression is considered "maxed" is 10^LOG_MAX (~100M/s).
const LOG_MAX = 8;
// Ratio at which the hue reaches full red; beyond this it turns white-hot.
const RED_AT = 0.85;

// Continuous 0..1 progression, log-scaled so early growth is visible and the
// long endgame tail still advances. Clamped and safe for zero/negative tps.
export function progressionRatio(tps) {
  const safeTps = Math.max(0, tps);
  const ratio = Math.log10(1 + safeTps) / LOG_MAX;
  return Math.min(1, Math.max(0, ratio));
}

// Which singularity phase the ratio falls in, plus a 0..1 blend within that band
// for smooth morphing between adjacent layouts. index is clamped to PHASES.
export function singularityPhase(tps) {
  const ratio = progressionRatio(tps);
  const count = PHASES.length;
  const scaled = ratio * count;
  const index = Math.min(count - 1, Math.floor(scaled));
  const blend = Math.min(1, Math.max(0, scaled - index));
  return { index, blend, ratio };
}

// Numeric accent colour, ramped green -> red -> white-hot. Green (hsl 135 100%
// 60% = #33ff66) at ratio 0; hue falls to red by RED_AT; past RED_AT the colour
// brightens toward white for a "white-hot" endgame.
export function accentHsl(tps) {
  const ratio = progressionRatio(tps);
  const h = Math.round(135 * (1 - Math.min(ratio / RED_AT, 1)));
  const hotness = Math.max(0, (ratio - RED_AT) / (1 - RED_AT));
  const l = Math.round(60 + 25 * hotness);
  return { h, s: 100, l };
}

// CSS custom properties for the accent colour, derived from accentHsl.
export function accentVars(tps) {
  const { h, s, l } = accentHsl(tps);
  return {
    '--accent-h': `${h}`,
    '--accent-s': `${s}%`,
    '--accent-l': `${l}%`,
  };
}
