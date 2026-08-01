// Static click-power upgrade definitions — a required tier chain.
// Pure data — no logic. Each upgrade is a one-time purchase that multiplies
// clickPower. `requires` is the id of the tier that must be owned first.
// Fields: id, name, multiplier, cost (tokens), requires (id | null), blurb.
export const UPGRADES = [
  {
    id: 'reinforced-keycaps',
    name: 'Reinforced Keycaps',
    multiplier: 2,
    cost: 500,
    requires: null,
    blurb: 'Sturdier caps let you hammer out tokens twice as fast.',
  },
  {
    id: 'mechanical-switches',
    name: 'Mechanical Switches',
    multiplier: 2,
    cost: 10000,
    requires: 'reinforced-keycaps',
    blurb: 'Tactile switches register every keystroke.',
  },
  {
    id: 'predictive-autocomplete',
    name: 'Predictive Autocomplete',
    multiplier: 3,
    cost: 250000,
    requires: 'mechanical-switches',
    blurb: 'The IDE finishes your tokens for you.',
  },
  {
    id: 'neural-typing',
    name: 'Neural Typing Assist',
    multiplier: 3,
    cost: 8000000,
    requires: 'predictive-autocomplete',
    blurb: 'A model drafts tokens as fast as you think them.',
  },
  {
    id: 'cortex-link',
    name: 'Direct Cortex Link',
    multiplier: 5,
    cost: 500000000,
    requires: 'neural-typing',
    blurb: 'Think it, and the tokens appear.',
  },
];
