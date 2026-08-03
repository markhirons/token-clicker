// Static generator definitions (AI-tool progression, loosely historical).
// Pure data — no logic. Ordered from cheapest to most expensive.
// Fields: id, name, icon, baseCost (tokens), baseTps (tokens/sec each), blurb.
export const GENERATORS = [
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    icon: '⌨️',
    baseCost: 15,
    baseTps: 0.1,
    blurb: "IDE autocomplete: guessing your next keystroke since the '90s.",
  },
  {
    id: 'chatbot',
    name: 'Chatbot',
    icon: '💬',
    baseCost: 100,
    baseTps: 1,
    blurb: 'From ELIZA (1966) to rule-based FAQ helpers.',
  },
  {
    id: 'spam-filter',
    name: 'Spam Filter',
    icon: '🛡️',
    baseCost: 1100,
    baseTps: 8,
    blurb: 'Naive Bayes classifiers quietly cleaning your inbox.',
  },
  {
    id: 'image-recognizer',
    name: 'Image Recognizer',
    icon: '👁️',
    baseCost: 12000,
    baseTps: 47,
    blurb: 'Deep CNNs win ImageNet (2012) and start to see.',
  },
  {
    id: 'voice-assistant',
    name: 'Voice Assistant',
    icon: '🎙️',
    baseCost: 130000,
    baseTps: 260,
    blurb: 'Siri & Alexa bring AI into the living room.',
  },
  {
    id: 'translation-engine',
    name: 'Translation Engine',
    icon: '🌐',
    baseCost: 1400000,
    baseTps: 1400,
    blurb: 'Neural machine translation breaks the language barrier.',
  },
  {
    id: 'llm-chatbot',
    name: 'LLM Chatbot',
    icon: '🧠',
    baseCost: 20000000,
    baseTps: 7800,
    blurb: 'Large language models hold a real conversation (2022).',
  },
  {
    id: 'code-copilot',
    name: 'Code Copilot',
    icon: '🤖',
    baseCost: 330000000,
    baseTps: 44000,
    blurb: 'An AI pair-programmer completes whole functions.',
  },
  {
    id: 'ai-agent',
    name: 'AI Agent',
    icon: '🦾',
    baseCost: 5100000000,
    baseTps: 260000,
    blurb: 'Autonomous agents plan and write code end-to-end.',
  },
  {
    id: 'agi',
    name: 'AGI',
    icon: '✨',
    baseCost: 75000000000,
    baseTps: 1600000,
    blurb: 'General intelligence. The tokens now flow themselves.',
  },
  {
    id: 'superintelligence',
    name: 'Superintelligence',
    icon: '🌌',
    baseCost: 1000000000000,
    baseTps: 10000000,
    blurb: 'Beyond human comprehension. It optimizes itself, and the tokens become infinite.',
  },
];

// Escalating-cost multiplier: each owned unit raises the next cost by 15%.
export const COST_MULTIPLIER = 1.15;

// Tokens gained per manual click before upgrades and passive bonuses.
export const CLICK_POWER = 1;

// Share of total tps folded into each manual click, so clicking scales with
// production yet stays minor next to passive income mid-to-late game.
export const TPS_CLICK_FRACTION = 0.02;

// Per-generator upgrades: up to 5 levels, each doubling that generator's output.
export const MAX_GENERATOR_UPGRADE = 5;
export const GENERATOR_UPGRADE_MULTIPLIER = 2;

// Upgrade pricing: first level costs 15× baseCost, each further level 8× more.
export const GENERATOR_UPGRADE_BASE_FACTOR = 15;
export const GENERATOR_UPGRADE_GROWTH = 8;
