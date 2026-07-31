# Feature: Retro Terminal Token-Stream Background

> **Type:** UI / visual enhancement (cosmetic).
> **Status:** Approved for implementation (2026-07-31).
> **Scope note:** This feature is **purely cosmetic**. It must not change any game
> mechanic, balance number, persistence behavior, or the frozen
> [functional-requirements.md](./functional-requirements.md). Follow
> [coding-guidelines.md](./coding-guidelines.md) and
> [.github/copilot-instructions.md](../.github/copilot-instructions.md).

## 1. Overview

Add a decorative, full-viewport **retro CRT terminal** background that sits *behind*
all game UI and continuously streams real text "tokens." It reinforces the AI theme:
the machine is "thinking" in the background, and the more powerful your AI becomes,
the faster and more coherent its output.

Two independent signals drive the effect:

- **Speed** — how fast tokens appear — scales with the game's live token rate
  (`tps`). It is **log-scaled and capped**, deliberately **not** 1:1: barely
  trickling early, a fast stream by the endgame.
- **Coherence** — whether tokens read as scrambled noise or real prose — scales with
  the **highest generator tier unlocked**. Fully scrambled at the start; fully
  readable only once **Superintelligence** is owned.

The streamed text is drawn from a bundled public-domain short story about a thinking
machine (see [§7 Content & licensing](#7-content--licensing)).

## 2. Goals & non-goals

**Goals**
- Ambient CRT terminal aesthetic behind the game (green-on-black, monospace,
  scanlines, blinking cursor, subtle glow).
- Token appearance rate tied to `tps` (log, capped, not 1:1).
- Token order goes scrambled → coherent as higher tiers are unlocked, fully coherent
  only at Superintelligence.
- Never obstructs or blocks the foreground UI.
- Performant at extreme `tps` (millions) and accessible.

**Non-goals**
- No change to game rules, costs, `tps` formula, click power, or persistence.
- No new runtime dependencies.
- No canvas/WebGL — DOM + CSS only (see [§5](#5-technical-design)).
- Not part of the frozen functional spec; lives as its own feature doc.

## 3. Visual design

- **Palette:** near-black background (`#0b0f0b` / existing dark theme), phosphor-green
  text (`#33ff66`), dimmed so foreground UI stays readable.
- **Type:** monospace (`ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`).
- **CRT flourishes:** faint scanline overlay (repeating CSS gradient), soft text-shadow
  glow, a blinking block cursor at the stream head, optional slow flicker.
- **Legibility:** tokens render at low opacity (≈0.15–0.35). Foreground content may sit
  on a subtly translucent panel so text/buttons stay high-contrast.
- **Reduced motion:** when `prefers-reduced-motion: reduce`, disable flicker and slow or
  freeze the stream (render a static, faint fill instead of animating).

## 4. Behavior

### 4.1 Speed (driven by `tps`)

Tokens are emitted at `emissionRate(tps)` **tokens per second**:

```
emissionRate(tps) = clamp(BASE + K * log10(1 + tps), MIN, MAX)
```

Starter constants (tunable — mark as such in code):

| Constant | Value | Purpose |
| -------- | ----- | ------- |
| `BASE`   | 0.5   | floor trickle at ~0 tps |
| `K`      | 6     | growth per order of magnitude of tps |
| `MIN`    | 0.2   | never fully stops while playing |
| `MAX`    | 200   | hard cap protecting performance |

Example mapping:

| `tps`     | ~tokens/sec |
| --------- | ----------- |
| 0 (idle)  | 0.5         |
| 0.1       | ~0.75       |
| 10        | ~6.7        |
| 100       | ~12.5       |
| 10,000    | ~24.5       |
| 1,000,000 | ~36.5       |
| 1e40      | 200 (capped) |

Note the intentional decoupling: extreme `tps` shows at most 200 tokens/sec on screen,
**not** a million. The cap keeps DOM node count bounded.

### 4.2 Coherence (driven by highest tier unlocked)

Let `highestTierIndex` be the 1-based index (1…11) of the highest generator the player
owns at least one of (0 if none). Coherence is:

```
coherence = ease(highestTierIndex / 11)      // 0..1, ease e.g. x^1.5
```

- `coherence = 0` → every emitted token is a **random** token from the corpus (scrambled).
- `coherence = 1` (**Superintelligence**, tier 11, owned) → tokens are read **in order**
  from the story, so the background reads as real prose.
- In between, each token is sequential with probability `coherence`, otherwise random.
  This yields increasingly long coherent runs as the player advances.

Generator tier order (from [src/data/generators.js](../src/data/generators.js)):

| Tier | Generator | Coherence at this tier (`x^1.5`) |
| ---- | --------- | -------------------------------- |
| 1 | Autocomplete | ~0.03 |
| 2 | Chatbot | ~0.08 |
| 3 | Spam Filter | ~0.14 |
| 4 | Image Recognizer | ~0.22 |
| 5 | Voice Assistant | ~0.31 |
| 6 | Translation Engine | ~0.41 |
| 7 | LLM Chatbot | ~0.51 |
| 8 | Code Copilot | ~0.63 |
| 9 | AI Agent | ~0.75 |
| 10 | AGI | ~0.87 |
| 11 | Superintelligence | 1.00 |

### 4.3 Token selection (pure, seedable)

`nextToken(streamState, coherence, rng)`:
1. Draw `r = rng()`.
2. If `r < coherence`: emit the token at the sequential pointer, then advance the
   pointer (wrap at end of corpus).
3. Else: emit a token at a random corpus index (pointer unchanged).
4. Return `{ token, nextState }` — never mutate inputs (immutability rule).

## 5. Technical design

Follow the repo's separation of concerns: **pure logic in `src/services/`, no React
or DOM in it**; React/DOM only in the component.

### 5.1 Pure module — `src/services/terminalStream.js`
- `emissionRate(tps): number` — formula in §4.1, clamped.
- `coherenceForOwned(generators): number` — derives `highestTierIndex` from generator
  view data (`owned > 0`) and returns eased 0..1 (§4.2).
- `tokenize(text): string[]` — split corpus into word+punctuation tokens (LLM-token feel).
- `nextToken(streamState, coherence, rng): { token, nextState }` — §4.3.
- Accepts an injectable `rng` (default `Math.random`) so tests are deterministic.

### 5.2 Data — `src/data/corpus.js`
- Exports the Moxon's Master text (raw string and/or pre-tokenized array).
- Header comment with title, author, year, source (Project Gutenberg), and public-domain
  statement (§7).

### 5.3 Component — `src/components/TerminalBackground.jsx`
- Props: `tps: number`, `generators: Array` (the same view data `useGameState` returns).
- Renders a fixed, full-viewport container holding the terminal lines + a blinking cursor.
- **Hot loop runs outside React state:** use `requestAnimationFrame` and write into a
  `ref`-held line buffer / target DOM node. Accumulate fractional tokens
  (`accumulator += emissionRate(tps) * dtSeconds`) and flush whole tokens. **Do not**
  drive per-token updates through `setState` (would thrash rendering).
- Maintain a **capped** line buffer (e.g. last N lines that fit the viewport); drop the
  oldest as new tokens push the stream, giving a scrolling-terminal feel.
- `aria-hidden="true"` (decorative). Respect `prefers-reduced-motion`.
- Recompute `emissionRate`/`coherence` from the latest props each frame (cheap).

### 5.4 Styling — `src/components/TerminalBackground.css` (or in `App.css`)
- CRT theme, scanline overlay, cursor blink, glow, optional flicker (flicker gated behind
  `prefers-reduced-motion`).

### 5.5 Layering — never obstruct the UI
- Background: `position: fixed; inset: 0; z-index: 0; pointer-events: none;`
- App content: ensure `.app` is `position: relative; z-index: 1;`
- `pointer-events: none` guarantees clicks/buys always reach the foreground.

### 5.6 Wiring — `src/App.jsx`
- Mount as the **first** child so it paints behind:
  ```jsx
  <TerminalBackground tps={tps} generators={generators} />
  ```
- `tps` and `generators` are already returned by `useGameState` — **no hook changes needed.**

## 6. Performance & accessibility
- Capped `emissionRate` (`MAX`) + capped line buffer ⇒ bounded DOM/work regardless of `tps`.
- Single `requestAnimationFrame` loop; no React re-render per token.
- `prefers-reduced-motion: reduce` → freeze/slow animation, no flicker.
- Decorative only: `aria-hidden`, not focusable, `pointer-events: none`.
- Keep token opacity low enough that foreground text meets contrast expectations.

## 7. Content & licensing
- **Text:** *Moxon's Master* by **Ambrose Bierce** (first published 1899). A short story
  about a chess-playing machine that turns on its maker — thematically on-point.
- **License:** US **public domain** (published pre-1929). Source: Project Gutenberg.
- Include attribution + public-domain note in `src/data/corpus.js`.
- **Do not** use Isaac Asimov or other still-copyrighted texts — they are not free to
  ship in a public web app.

## 8. Testing
Per repo conventions (Vitest + RTL; every pure function in `src/services/` gets tests,
~80% coverage on logic):

- `src/services/terminalStream.test.js`:
  - `emissionRate` is monotonic non-decreasing in `tps`, respects `MIN`/`MAX` clamps.
  - `coherenceForOwned` returns 0 with nothing owned, 1 when Superintelligence owned,
    and increases with higher tiers.
  - `nextToken` with a seeded/stubbed `rng`: `r < coherence` returns the sequential token
    and advances the pointer; otherwise returns a random token and leaves the pointer;
    inputs are never mutated; pointer wraps at corpus end.
  - `tokenize` splits a small sample into the expected tokens.
- Optional light component test: `TerminalBackground` renders, is `aria-hidden`, and its
  root carries `pointer-events: none` (animation itself need not be asserted).

## 9. Acceptance criteria
1. A CRT terminal background is visible behind the game; the foreground UI renders on top.
2. Clicking and buying are **never** blocked by the background (`pointer-events: none`).
3. At low `tps` with no/few generators, tokens trickle in and read as scrambled noise.
4. Buying higher tiers visibly increases speed **and** coherence.
5. With Superintelligence owned, the stream is fast and reads *Moxon's Master* in order.
6. `prefers-reduced-motion` slows or freezes the animation and disables flicker.
7. No visible jank at very high `tps` (emission + DOM nodes stay capped).
8. `npm run lint` is clean and `npm test` passes, including the new `terminalStream` tests.

## 10. Files
**New**
- `docs/ui-terminal-background.md` (this document)
- `src/data/corpus.js`
- `src/services/terminalStream.js`
- `src/services/terminalStream.test.js`
- `src/components/TerminalBackground.jsx`
- `src/components/TerminalBackground.css` (or styles appended to `App.css`)

**Edit**
- `src/App.jsx` — mount `<TerminalBackground />` as the first child.
- `src/App.css` / `src/index.css` — layering / `z-index` so `.app` sits above the background.

**Reuse (no change)**
- `src/hooks/useGameState.js` — already exposes `tps` and `generators`.
- `src/data/generators.js` — tier order for the coherence signal.
