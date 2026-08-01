# AI Token Clicker — Stretch Goals Functional Requirements

> **Status:** Approved for implementation (2026-07-31). Extends the frozen
> [functional-requirements.md](./functional-requirements.md). Covers the two
> stretch goals: **click-power upgrades** and **achievements / milestones**.

## Introduction

These features build on the MVP without changing its core loop. They add a
sense of progression beyond generators: the player can permanently boost their
manual click power, and earn cosmetic achievements tied to AI-history milestones.
Both persist in `localStorage` alongside existing state and are cleared by Reset.

## Feature 1 — Click-Power Upgrades

1. **Tiered one-time upgrades** — There are 5 click-power upgrades, each bought
   at most once. Buying an upgrade permanently multiplies `clickPower`.
2. **Required chain** — Upgrades form a linear chain: each tier requires the
   previous tier to be owned before it can be purchased. Only the next
   un-owned tier is buyable at any time.
3. **Multiplicative effect** — `clickPower = 1 × (product of owned upgrade
   multipliers)`. `clickPower` is derived from owned upgrades, never stored.
4. **Affordability gating** — An upgrade's buy control is disabled when it is
   already owned, its prerequisite is not met, or the player cannot afford it.
5. **Manual generation uses clickPower** — A click adds the current `clickPower`
   (instead of the constant `1`) to the balance.

### Content — Upgrades

Base `clickPower = 1`. Cumulative click power: `1 → 2 → 4 → 12 → 36 → 180`.

| # | id                     | Name                    | Multiplier | Cost        | Requires               |
|---|------------------------|-------------------------|-----------:|------------:|------------------------|
| 1 | reinforced-keycaps     | Reinforced Keycaps      | ×2         | 500         | —                      |
| 2 | mechanical-switches    | Mechanical Switches     | ×2         | 10,000      | reinforced-keycaps     |
| 3 | predictive-autocomplete| Predictive Autocomplete | ×3         | 250,000     | mechanical-switches    |
| 4 | neural-typing          | Neural Typing Assist    | ×3         | 8,000,000   | predictive-autocomplete|
| 5 | cortex-link            | Direct Cortex Link      | ×5         | 500,000,000 | neural-typing          |

Blurbs:
- Reinforced Keycaps: "Sturdier caps let you hammer out tokens twice as fast."
- Mechanical Switches: "Tactile switches register every keystroke."
- Predictive Autocomplete: "The IDE finishes your tokens for you."
- Neural Typing Assist: "A model drafts tokens as fast as you think them."
- Direct Cortex Link: "Think it, and the tokens appear."

## Feature 2 — Achievements / Milestones

1. **Milestone unlocks** — Achievements unlock automatically when their trigger
   condition is met during play. Once unlocked, they stay unlocked.
2. **Cosmetic only** — Achievements grant no gameplay bonus; they are flavor and
   progress markers.
3. **Unlock toast** — When an achievement unlocks, a transient toast notification
   appears and then auto-dismisses.
4. **Achievements panel** — A viewable list shows every achievement with its
   locked/unlocked state and description, opened from a control in the UI.
5. **Lifetime tracking** — The game tracks `totalEarned` (all tokens ever gained
   from clicks and passive production) and `clickCount` (total manual clicks) to
   support milestone triggers.

### Trigger types

- `totalEarned` — lifetime tokens earned ≥ value
- `clickCount` — total manual clicks ≥ value
- `totalTps` — current total production ≥ value
- `generatorsOwnedTotal` — sum of all owned generators ≥ value
- `generatorOwnedAny` — any single generator owned ≥ value
- `generatorOwned` — a specific generator (`id`) owned ≥ value
- `ownAllGenerators` — at least one of every generator owned
- `upgradesPurchased` — number of click upgrades owned ≥ value

### Content — Achievements

| id               | Name                 | Trigger                                   | Description                          |
|------------------|----------------------|-------------------------------------------|--------------------------------------|
| hello-world      | Hello, World         | totalEarned ≥ 1                           | Earn your first token.               |
| warming-up       | Warming Up           | totalEarned ≥ 1,000                       | Earn 1K tokens all-time.             |
| token-economy    | Token Economy        | totalEarned ≥ 1,000,000                   | Earn 1M tokens all-time.             |
| data-center      | Data Center          | totalEarned ≥ 1,000,000,000               | Earn 1B tokens all-time.             |
| singularity-fund | Singularity Fund     | totalEarned ≥ 1,000,000,000,000           | Earn 1T tokens all-time.             |
| button-masher    | Button Masher        | clickCount ≥ 100                          | Click 100 times.                     |
| rsi-incoming     | RSI Incoming         | clickCount ≥ 1,000                        | Click 1,000 times.                   |
| mechanical-symp  | Mechanical Sympathy  | clickCount ≥ 10,000                       | Click 10,000 times.                  |
| idle-hands       | Idle Hands           | totalTps ≥ 100                            | Reach 100 tokens/sec.                |
| automation-nation| Automation Nation    | totalTps ≥ 10,000                         | Reach 10K tokens/sec.                |
| set-and-forget   | Set It and Forget It | totalTps ≥ 1,000,000                      | Reach 1M tokens/sec.                 |
| first-hire       | First Hire           | generatorsOwnedTotal ≥ 1                  | Own your first generator.            |
| mass-production  | Mass Production      | generatorOwnedAny ≥ 25                    | Own 25 of a single generator.        |
| full-stack       | Full Stack           | ownAllGenerators                          | Own at least one of every generator. |
| it-speaks        | It Speaks            | generatorOwned llm-chatbot ≥ 1            | Own an LLM Chatbot (2022 era).       |
| it-thinks        | It Thinks            | generatorOwned agi ≥ 1                    | Own an AGI.                          |
| beyond-us        | Beyond Us            | generatorOwned superintelligence ≥ 1     | Own a Superintelligence.             |
| overclocked      | Overclocked          | upgradesPurchased ≥ 1                     | Buy your first click upgrade.        |
| cybernetic       | Cybernetic           | upgradesPurchased ≥ 5                     | Buy every click upgrade.             |

## Persistence & Migration

- Game state gains fields: `upgrades: {}`, `achievements: {}`, `totalEarned: 0`,
  `clickCount: 0`. `freshState()` initializes them.
- Save validation stays lenient — old saves missing these fields load and are
  normalized to include the defaults, so no save is broken by the upgrade.
- **Reset** clears upgrades and achievements along with the rest of progress.

## Technical Constraints

- Pure logic (upgrade purchase, click power, achievement checks) stays free of
  React/DOM/localStorage, in `src/services/`.
- Game state remains immutable; operations return new objects.
- Testing: Vitest + React Testing Library; every new pure function is unit tested.

## Out of Scope

- Achievement gameplay bonuses (achievements are cosmetic).
- Upgrades other than click-power (no generator/global multipliers, no prestige).

## Success Criteria

- Buying an upgrade deducts its cost and increases the tokens gained per click.
- Upgrades can only be bought in order; owned/locked/unaffordable controls are
  disabled appropriately.
- Achievements unlock at their thresholds, show a toast, and appear unlocked in
  the achievements panel.
- Upgrades and achievements persist across a refresh and are cleared by Reset.
- New pure logic has passing unit tests.
