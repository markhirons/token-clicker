// Display helpers — pure, no React. Turns big token counts into compact,
// readable labels (e.g. 1200 -> "1.2K", 3_400_000 -> "3.4M").

// Largest-first so the first match is the right magnitude.
const UNITS = [
  { value: 1e18, suffix: 'Qi' },
  { value: 1e15, suffix: 'Qa' },
  { value: 1e12, suffix: 'T' },
  { value: 1e9, suffix: 'B' },
  { value: 1e6, suffix: 'M' },
  { value: 1e3, suffix: 'K' },
];

// Drop a trailing ".0" so "15.0K" reads as "15K".
function trimZero(text) {
  return text.replace(/\.0$/, '');
}

// Format a number for display. Values under 1000 show in full (whole numbers
// grouped with locale separators, fractions kept to one decimal); larger values
// are abbreviated with a magnitude suffix and one decimal place.
export function formatNumber(value) {
  if (!Number.isFinite(value)) return '0';

  const abs = Math.abs(value);
  if (abs < 1000) {
    return Number.isInteger(value)
      ? value.toLocaleString()
      : trimZero(value.toFixed(1));
  }

  const unit = UNITS.find((u) => abs >= u.value);
  return `${trimZero((value / unit.value).toFixed(1))}${unit.suffix}`;
}

// Like formatNumber but keeps full digits (grouped with separators) up to 9
// digits so the running total stays legible and visibly climbing; values of a
// billion or more fall back to the abbreviated form.
export function formatFull(value) {
  if (!Number.isFinite(value)) return '0';

  const abs = Math.abs(value);
  if (abs < 1e9) {
    return Number.isInteger(value)
      ? value.toLocaleString()
      : trimZero(value.toFixed(1));
  }

  return formatNumber(value);
}
