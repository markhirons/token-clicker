# AI Token Clicker

An AI-themed incremental **clicker** game inspired by Cookie Clicker. Click to
generate **tokens**, then spend them on AI **generators** — from humble IDE
autocomplete all the way up to superintelligence — that automatically produce
tokens over time. The generator progression loosely follows the history of AI.

It's a static React + Vite single-page app with **no backend**: all progress is
saved in your browser's `localStorage`.

![AI Token Clicker gameplay](docs/screenshot.png)

## Features

- Click to earn tokens (`+1` per click).
- 11 buyable generators with escalating costs (`baseCost * 1.15 ^ owned`) that
  add passive tokens-per-second.
- Achievements, a live "singularity" data-cloud visualization, and sound.
- Auto-saves to `localStorage`; a **Reset** control clears progress.

## Getting started

```bash
npm install
npm run dev      # start the dev server
```

Then open the printed local URL (e.g. `http://localhost:5173/token-clicker/`).

## Scripts

| Command            | Description                     |
| ------------------ | ------------------------------- |
| `npm run dev`      | Start the Vite dev server       |
| `npm run build`    | Build for production            |
| `npm run preview`  | Preview the production build    |
| `npm run lint`     | Run ESLint                      |
| `npm test`         | Run the Vitest test suite       |
| `npm run coverage` | Run tests with coverage report  |
