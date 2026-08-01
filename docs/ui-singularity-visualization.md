# Feature: 3D Singularity Particle Visualization

> **Type:** UI / visual enhancement (cosmetic).
> **Status:** Approved for implementation (2026-08-01).
> **Scope note:** This feature is **purely cosmetic**. It must not change any game
> mechanic, balance number, persistence behavior, or the frozen
> [functional-requirements.md](./functional-requirements.md). Follow
> [coding-guidelines.md](./coding-guidelines.md) and
> [.github/copilot-instructions.md](../.github/copilot-instructions.md).

## 1. Overview

Replace the ASCII `ProgressionMascot` in the stage with a **3D particle
visualization** built with [Three.js](https://threejs.org/). It depicts the road
to the AI singularity as the birth and death of a star, rendered entirely as a
cloud of glowing points (no solid meshes):

1. **raw data cloud** — scattered points drifting in a loose, slowly spinning haze.
2. **coalescing corpus** — the haze flattens into a spinning accretion disk.
3. **model ignition** — the disk collapses into a bright, glowing sphere (a star).
4. **intelligence explosion** — the star detonates: points expand in pulsing shells.
5. **the singularity** — a black hole: a dark core ringed by a bright, fast-orbiting
   accretion disk and a lensed photon-ring halo (per the CNRS black-hole render).

The visualization is driven by the same signal as the rest of the theme: the
game's live token rate (`tps`), log-scaled and capped. Points are colored by the
existing accent ramp (green → red → white-hot), with the black hole's disk shifted
to a warm orange to match the reference image.

## 2. Goals & non-goals

**Goals**

- A single, self-contained Three.js particle system occupying the stage where the
  ASCII mascot was, morphing smoothly through the five phases as `tps` grows.
- Particle count kept modest (~900) — impressive but light.
- Colors follow the shared accent ramp; the black-hole disk is warm orange.
- Fully replaces the ASCII mascot (component, data, and tests removed).
- Accessible and performant; never blocks the foreground UI.

**Non-goals**

- No change to game rules, numbers, persistence, or the terminal background.
- No physically accurate simulation — the phases are stylized, not scientific.
- No orbit controls or user interaction; it is ambient decoration.

## 3. Driving signal & phases

The phase is derived from `progressionRatio(tps)` (the existing log-scaled,
capped `[0,1]` signal; maxed at `tps = 10^8`). The `[0,1]` range is split into
five equal bands, and a local blend factor within each band drives the smooth
morph between adjacent layouts.

| Band          | Phase                     | Caption label             |
| ------------- | ------------------------- | ------------------------- |
| `[0.0, 0.2)`  | dust cloud                | **raw data cloud**        |
| `[0.2, 0.4)`  | accretion disk            | **coalescing corpus**     |
| `[0.4, 0.6)`  | star                      | **model ignition**        |
| `[0.6, 0.8)`  | supernova                 | **intelligence explosion**|
| `[0.8, 1.0]`  | black hole                | **the singularity**       |

The supernova is a *held* state (the player may sit at any `tps`), so it must
continuously churn/pulse rather than fire once and freeze.

## 4. Visual behavior per phase

- **raw data cloud** — points fill a fuzzy sphere; gentle turbulent drift plus a
  slow overall rotation.
- **coalescing corpus** — points migrate onto a flat annulus in the orbital plane
  (small vertical thickness) and orbit the center, inner points faster than outer.
- **model ignition** — points collapse toward a small, bright sphere with subtle
  surface churn; brightest, tightest state.
- **intelligence explosion** — points expand outward in pulsing concentric shells;
  maximum brightness; keeps moving while held.
- **the singularity** — a dark central void (points pushed outside an event-horizon
  radius) surrounded by a thin, fast-orbiting warm-orange accretion disk plus a
  lensed halo arc above/below the core to suggest the photon ring.

## 5. Technical requirements

- **Library:** raw `three` (no `@react-three/fiber`). Bundled normally (no lazy
  load). Mirror the existing [TerminalBackground](../src/components/TerminalBackground.jsx)
  pattern: a `requestAnimationFrame` loop inside `useEffect`, latest props read via
  refs (no per-frame React re-render), full teardown on unmount.
- **Rendering:** one `THREE.Points` with a `BufferGeometry` (position + color
  attributes), additive blending, and a soft round point sprite for glow. Device
  pixel ratio capped (≤ 2). Renderer sized to its container; responds to resize.
- **Purity:** phase/color math lives in pure, tested service functions
  (`progressionRatio`, `singularityPhase`, `accentHsl`) with no React/DOM. The
  component only orchestrates the scene.
- **Color:** derive point color from `accentHsl(tps)` (the numeric form of the
  existing accent ramp); the black-hole disk overrides toward warm orange.

## 6. Accessibility & performance

- Wrap the canvas in a `<figure aria-label="AI singularity: {label}">` with a
  visible `<figcaption>` caption; the canvas itself is `aria-hidden`.
- Respect `prefers-reduced-motion: reduce`: render a single static frame at the
  current phase instead of running the animation loop.
- The visualization is `pointer-events: none` and never intercepts clicks.
- Dispose of geometry, material, textures, and the renderer on unmount to avoid
  WebGL context leaks. Cap work per frame so extreme `tps` never stutters.

## 7. Out of scope

- Accounts, persistence, or any state beyond the `tps`-derived phase.
- User camera controls, post-processing pipelines, or scientific accuracy.
- Changes to generators, upgrades, achievements, or the terminal background.
