# Coding Guidelines — AI Token Clicker

These guidelines keep the codebase consistent, testable, and easy to reason about.
They apply to all source under `src/`.

## Principles

- **KISS** — Prefer the simplest solution that satisfies the requirement. This is a
  small game; avoid speculative abstraction.
- **DRY** — Extract shared logic once it is genuinely repeated, not before.
- **SOLID (pragmatically)** — Each module has one clear responsibility. Pure game
  logic must not depend on React.

## Architecture

- **Separation of concerns:**
  - `src/data/` — static content (generator definitions). No logic.
  - `src/services/` — pure functions (game engine, storage). No React, no JSX.
  - `src/hooks/` — React state, effects, and the game loop.
  - `src/components/` — presentational React components.
- **Pure logic is framework-free.** `gameEngine.js` functions take inputs and return
  new values; they never mutate arguments and never touch the DOM or `localStorage`.
- **Immutability.** Treat game state as immutable; return new objects/arrays rather
  than mutating in place.

## Naming

- Files: `camelCase.js` for logic/hooks, `PascalCase.jsx` for components.
- Functions: verbs (`buyGenerator`, `costOf`, `totalTps`).
- Constants: `UPPER_SNAKE_CASE` for true constants (e.g. `COST_MULTIPLIER`).
- React components and hooks: `PascalCase` components, `useThing` hooks.

## React

- Function components only; no class components.
- Keep components presentational — lift game state into `useGameState`.
- Pass data down via props; keep prop lists small and named clearly.

## Testing

- Every pure function in `src/services/` has unit tests (Vitest).
- Test behavior and edge cases (affordability, cost escalation, corrupt saves), not
  implementation details.
- Target ~80% coverage on game logic. Components get smoke/interaction tests.

## Style

- Use `const`/`let`, never `var`.
- Prefer early returns over deep nesting.
- Comments explain **why**, not **what**; keep them short.
- Run `npm run lint` and `npm test` before committing.
