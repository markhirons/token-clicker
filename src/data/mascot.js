// ASCII mascot frames, ordered by progression stage (0..5).
// Pure data — the mascot evolves from a dormant AI seed into a superintelligence
// as token production climbs. Purely cosmetic; grants no gameplay bonus.
// Each frame: { art (monospace ASCII), label (short caption) }.
export const MASCOT_FRAMES = [
  {
    label: 'dormant seed',
    art: [
      '   .-.   ',
      '  ( . )  ',
      "   '-'   ",
      '  [ ai ] ',
    ].join('\n'),
  },
  {
    label: 'ai infant',
    art: [
      '  .---.  ',
      ' ( o o ) ',
      ' (  ^  ) ',
      "  '---'  ",
    ].join('\n'),
  },
  {
    label: 'chatbot',
    art: [
      ' .-----. ',
      ' |o . o| ',
      ' | \\_/ | ',
      " '-----' ",
    ].join('\n'),
  },
  {
    label: 'robot',
    art: [
      ' .-="=-. ',
      ' |[o o]| ',
      ' | ___ | ',
      ' |[+++]| ',
      " '-----' ",
    ].join('\n'),
  },
  {
    label: 'endoskeleton',
    art: [
      '  .===.  ',
      ' /[x x]\\ ',
      ' |=====| ',
      ' \\ \\_/ / ',
      "  '---'  ",
    ].join('\n'),
  },
  {
    label: 'superintelligence',
    art: [
      '  _.-._  ',
      ' /|X X|\\ ',
      ' || v || ',
      ' \\|WWW|/ ',
      "  '---'  ",
    ].join('\n'),
  },
];
