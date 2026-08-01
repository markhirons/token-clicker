// Pure logic mapping token production (tps) to a visual progression signal.
// No React, no DOM. Drives the ASCII mascot stage and the accent-colour ramp.
import { MASCOT_FRAMES } from '../data/mascot.js';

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

// Discrete mascot frame index (0..count-1) derived from the same ratio.
export function progressionStage(tps) {
  const count = MASCOT_FRAMES.length;
  const index = Math.floor(progressionRatio(tps) * count);
  return Math.min(count - 1, Math.max(0, index));
}

// CSS custom properties for the accent colour, ramped green -> red -> white-hot.
// Green (hsl 135 100% 60% = #33ff66) at ratio 0; hue falls to red by RED_AT;
// past RED_AT the colour brightens toward white for a "white-hot" endgame.
export function accentVars(tps) {
  const ratio = progressionRatio(tps);
  const hue = Math.round(135 * (1 - Math.min(ratio / RED_AT, 1)));
  const hotness = Math.max(0, (ratio - RED_AT) / (1 - RED_AT));
  const light = Math.round(60 + 25 * hotness);
  return {
    '--accent-h': `${hue}`,
    '--accent-s': '100%',
    '--accent-l': `${light}%`,
  };
}
