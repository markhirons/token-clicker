# AI Token Clicker — Functional Requirements

> **Status:** Frozen spec of record (2026-07-31). This document is the source of
> truth for what the capstone builds. Changes require an explicit spec revision.

## Introduction

**AI Token Clicker** is an AI-themed incremental "clicker" game inspired by Cookie
Clicker. The player clicks to generate **tokens** and spends those tokens on AI
**generators** (autocomplete, chatbots, LLMs, agents, AGI, …) that automatically
produce more tokens over time. The generator progression loosely follows the
history of AI development.

The game is a **static single-page application** with **no backend**. All state
lives in the browser (`localStorage`). It is built with React + Vite and deployed
to GitHub Pages via GitHub Actions.

## Core Features

1. **Manual Token Generation** — A primary click target yields `clickPower` tokens
   per click. `clickPower` starts at `1` and is constant in the MVP.
2. **Token Balance** — A single currency ("tokens") is always visible and never
   goes negative.
3. **Generators (Automatic Production)** — Buyable generators each add `baseTps`
   (tokens per second) to passive production. Total production is
   `sum(owned * baseTps)` across all generators. There are 11 generators.
4. **Escalating Cost** — Each generator's next-purchase cost is
   `round(baseCost * 1.15 ^ owned)`.
5. **Passive Tick** — A ~100 ms loop adds `totalTPS * elapsedSeconds` to the
   balance.
6. **Affordability Gating** — A generator's buy control is disabled when the
   player cannot afford it. Each generator shows its current cost and owned count.
7. **Persistence** — Game state auto-saves to `localStorage` periodically and on
   page unload. Corrupt or missing saves fall back gracefully to a fresh game. A
   **Reset** control clears saved progress.

## Content — Generators

`clickPower = 1`, cost multiplier `= 1.15`.

| #  | Name               | Base Cost         | Base TPS   | Blurb |
|----|--------------------|-------------------|------------|-------|
| 1  | Autocomplete       | 15                | 0.1        | IDE autocomplete: guessing your next keystroke since the '90s. |
| 2  | Chatbot            | 100               | 1          | From ELIZA (1966) to rule-based FAQ helpers. |
| 3  | Spam Filter        | 1,100             | 8          | Naive Bayes classifiers quietly cleaning your inbox. |
| 4  | Image Recognizer   | 12,000            | 47         | Deep CNNs win ImageNet (2012) and start to see. |
| 5  | Voice Assistant    | 130,000           | 260        | Siri & Alexa bring AI into the living room. |
| 6  | Translation Engine | 1,400,000         | 1,400      | Neural machine translation breaks the language barrier. |
| 7  | LLM Chatbot        | 20,000,000        | 7,800      | Large language models hold a real conversation (2022). |
| 8  | Code Copilot       | 330,000,000       | 44,000     | An AI pair-programmer completes whole functions. |
| 9  | AI Agent           | 5,100,000,000     | 260,000    | Autonomous agents plan and write code end-to-end. |
| 10 | AGI                | 75,000,000,000    | 1,600,000  | General intelligence. The tokens now flow themselves. |
| 11 | Superintelligence  | 1,000,000,000,000 | 10,000,000 | Beyond human comprehension. It optimizes itself, and the tokens become infinite. |

## Out of Scope

- Accounts, authentication, cloud saves
- Any backend or server-side logic
- Leaderboards or multiplayer
- Monetization
- MCP integration
- Playwright / end-to-end browser test automation

## Technical Constraints

- **Stack:** React + Vite
- **Testing:** Vitest + React Testing Library
- **State:** `localStorage` only (no backend)
- **Hosting:** GitHub Pages, deployed via GitHub Actions
- **Architecture:** Pure game logic is kept separate from React components.

## Success Criteria (== MVP)

- Clicking the target increases the token balance.
- Buying a generator deducts its cost and increases total TPS.
- The balance auto-increases over time from passive production.
- Buy controls are disabled when the player cannot afford them.
- A generator's cost rises after each purchase.
- Progress persists across a page refresh.
- Reset clears saved progress and returns to a fresh game.
- Core game logic has passing unit tests.

## Stretch Goals (time permitting)

- Click-power upgrades.
- Achievements / milestones tied to AI eras.
