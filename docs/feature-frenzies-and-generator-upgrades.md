# AI Token Clicker — Frenzies & Generator Upgrades Functional Requirements

> **Status:** Approved for implementation (2026-08-03). Extends the frozen
> [functional-requirements.md](./functional-requirements.md) and the
> [stretch-goals-functional-requirements.md](./stretch-goals-functional-requirements.md).
> Covers three additions: **tps-scaled clicks**, **per-generator upgrades**, and
> **golden-token frenzies**.

## Introduction

These features deepen mid-to-late game progression without changing the core
loop. Manual clicking stays relevant as production grows, each generator can be
individually upgraded for a burst of output, and an occasional golden token
rewards active play with a short click frenzy. All new state persists in
`localStorage` alongside existing state and is cleared by **Reset**.

## Feature 1 — tps-Scaled Clicks

1. **Production-linked click power** — A manual click now yields
   `(base + totalTps × TPS_CLICK_FRACTION) × frenzyMultiplier` tokens, where
   `base` is `CLICK_POWER = 1` times every owned click-power upgrade multiplier.
2. **Minor by design** — `TPS_CLICK_FRACTION = 0.02`, so clicking scales with
   passive income but stays small next to it in the mid-to-late game.
3. **Derived, never stored** — Click power is computed from current state on
   every click; it is not persisted.
4. **Lifetime tracking** — Each click adds its gained tokens to `balance` and
   `totalEarned`, and increments `clickCount`.

## Feature 2 — Per-Generator Upgrades

1. **Up to 5 levels** — Each generator can be upgraded up to
   `MAX_GENERATOR_UPGRADE = 5` levels. Each level multiplies that generator's
   `baseTps` by `GENERATOR_UPGRADE_MULTIPLIER = 2` (so a level-`n` generator
   produces `baseTps × 2^n` per unit).
2. **Escalating upgrade cost** — The next level costs
   `round(baseCost × GENERATOR_UPGRADE_BASE_FACTOR × GENERATOR_UPGRADE_GROWTH ^ level)`,
   with `GENERATOR_UPGRADE_BASE_FACTOR = 15` and `GENERATOR_UPGRADE_GROWTH = 8`.
   The first level costs `15 × baseCost`; each further level costs `8×` more.
3. **Affordability gating** — A generator's upgrade control is disabled when the
   generator is already maxed or the player cannot afford the next level.
4. **Applies to production** — `totalTps` and each generator's displayed
   effective tps include the upgrade multiplier.
5. **Persistence** — Upgrade levels are stored per generator in
   `state.generatorUpgrades` (`{ [generatorId]: level }`) and default to `{}`.

## Feature 3 — Golden-Token Frenzies

1. **Unlock condition** — Golden tokens only begin appearing once the player
   owns at least one generator at or beyond the golden threshold tier
   (`GOLDEN_TIER_THRESHOLD = 4`, i.e. Voice Assistant or later).
2. **Randomized spawns** — Once unlocked, tokens spawn on a randomized schedule
   averaging `SPAWN_MEAN_MS = 180000` (~3 min) with `SPAWN_SPREAD_MS = 120000`
   spread, clamped to never fire sooner than 30 s.
3. **Drift and expiry** — A spawned token appears at a random horizontal
   position, drifts through the terminal background, and disappears after
   `GOLDEN_LIFETIME_MS = 9000` if not clicked.
4. **Frenzy reward** — Clicking a golden token starts a frenzy lasting
   `FRENZY_MS = 10000` that multiplies manual click power by
   `FRENZY_MULTIPLIER = 10`. Only manual clicks are boosted; passive production
   is unaffected.
5. **Transient state** — The active frenzy deadline and the on-screen token are
   UI-only state and are **not** persisted; they are cleared on Reset.
6. **Accessibility** — The golden token is a real `<button>` with an
   `aria-label` and title, and triggers a short haptic vibration on supported
   devices when audio is not muted.

## Content — Generator Icons

Each generator definition gains an `icon` emoji for display:

| id                 | Name               | Icon |
|--------------------|--------------------|:----:|
| autocomplete       | Autocomplete       | ⌨️   |
| chatbot            | Chatbot            | 💬   |
| spam-filter        | Spam Filter        | 🛡️   |
| image-recognizer   | Image Recognizer   | 👁️   |
| voice-assistant    | Voice Assistant    | 🎙️   |
| translation-engine | Translation Engine | 🌐   |
| llm-chatbot        | LLM Chatbot        | 🧠   |
| code-copilot       | Code Copilot       | 🤖   |
| ai-agent           | AI Agent           | 🦾   |
| agi                | AGI                | ✨   |
| superintelligence  | Superintelligence  | 🌌   |

## Architecture Notes

- **Pure logic** — `src/services/frenzy.js` holds golden-token/frenzy constants
  and pure helpers (`goldenUnlocked`, `rollSpawnDelay`, `isFrenzyActive`,
  `frenzyEndTime`) with no React, DOM, or timers. Generator-upgrade and
  tps-click math live in pure `src/services/gameEngine.js` functions
  (`generatorMultiplier`, `generatorUpgradeCost`, `buyGeneratorUpgrade`,
  `clickPowerOf`).
- **React integration** — `src/hooks/useGameState.js` schedules golden-token
  spawns/expiry, tracks the transient `frenzyUntil` and `golden` state, and
  exposes `onUpgradeGenerator` and `onGoldenClick` handlers.
- **Presentation** — `src/components/GoldenToken.jsx` renders the clickable
  token; `GeneratorCard.jsx` renders the per-generator upgrade control and
  effective tps.
- **Persistence** — Only `generatorUpgrades` is added to persisted state; frenzy
  and golden-token state remain in-memory only.
