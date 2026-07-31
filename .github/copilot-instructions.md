# Copilot Instructions — AI Token Clicker

AI Token Clicker is an AI-themed incremental "clicker" game (Cookie Clicker clone).
Click to earn **tokens**; spend tokens on **generators** that auto-produce tokens.
It is a **static React + Vite SPA with no backend** — all state lives in
`localStorage`. Deployed to GitHub Pages via GitHub Actions.

The authoritative spec is [docs/functional-requirements.md](../docs/functional-requirements.md).
Coding standards are in [docs/coding-guidelines.md](../docs/coding-guidelines.md).

## Project structure

- `src/data/` — static generator definitions (name, baseCost, baseTps, blurb). No logic.
- `src/services/` — **pure** logic: `gameEngine.js` (costOf, canAfford, buyGenerator,
  totalTps, tick) and `storage.js` (localStorage load/save/reset). No React here.
- `src/hooks/useGameState.js` — React state, the ~100 ms game loop, and persistence.
- `src/components/` — presentational components (Header, ClickZone, GeneratorList,
  GeneratorCard).

## Rules for generated code

- Keep pure game logic **free of React and DOM/localStorage access**; it takes inputs
  and returns new values without mutating them.
- Treat game state as **immutable** — return new objects/arrays.
- Follow KISS/DRY/SOLID pragmatically; this is a small game, avoid over-engineering.
- Naming: `camelCase.js` for logic/hooks, `PascalCase.jsx` for components; functions
  are verbs; true constants are `UPPER_SNAKE_CASE`.
- Use `const`/`let`, function components only, early returns over deep nesting.

## Game mechanics (source of truth)

- `clickPower = 1` (constant in MVP); a click adds `clickPower` tokens.
- Next-purchase cost: `round(baseCost * 1.15 ^ owned)`.
- Total production: `sum(owned * baseTps)`; tick adds `totalTps * elapsedSeconds`.
- Balance is never negative; buy controls disable when unaffordable.
- Persist to `localStorage` periodically and on unload; corrupt/missing saves fall
  back to a fresh game; a Reset control clears progress.

## Testing

- Vitest + React Testing Library. Every pure function in `src/services/` gets unit
  tests. Test behavior/edge cases, not implementation. Aim ~80% coverage on logic.
- Run `npm run lint` and `npm test` before committing.
