import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { PHASES } from '../data/singularity.js';
import { accentHsl, singularityPhase } from '../services/progression.js';
import './SingularityViz.css';

// Decorative 3D particle system: the road to the AI singularity told as the
// birth and death of a star (dust -> disk -> star -> supernova -> black hole).
// Follows the TerminalBackground pattern: an rAF loop outside React state, latest
// props via refs, purely cosmetic (aria-hidden canvas), full teardown on unmount.

const COUNT = 900; // modest particle budget: impressive but light
const LAST = PHASES.length - 1;
const TAU = Math.PI * 2;
const STATIC_TIME = 2.2; // frame shown when prefers-reduced-motion is set

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isLightTheme = () =>
  typeof document !== 'undefined' &&
  document.documentElement.getAttribute('data-theme') === 'light';

// Stable per-particle seeds so each phase layout is deterministic and morphs
// smoothly. ring marks the subset used for the black hole's photon-ring halo.
function makeSeeds(count) {
  const az = new Float32Array(count);
  const rad = new Float32Array(count);
  const elev = new Float32Array(count);
  const ph = new Float32Array(count);
  const ring = new Uint8Array(count);
  for (let i = 0; i < count; i += 1) {
    az[i] = Math.random() * TAU;
    rad[i] = Math.random();
    elev[i] = Math.random() * 2 - 1;
    ph[i] = Math.random();
    ring[i] = ph[i] > 0.78 ? 1 : 0;
  }
  return { az, rad, elev, ph, ring };
}

// Soft round glow sprite. Guards against jsdom's null 2D context in tests.
function makeSprite() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  let ctx = null;
  try {
    ctx = canvas.getContext('2d');
  } catch {
    ctx = null;
  }
  if (ctx) {
    const g = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2,
    );
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.3, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

// Writes the target position for one particle in the given phase layout.
function computePosition(layout, s, i, t, out) {
  const a = s.az[i];
  const rd = s.rad[i];
  const el = s.elev[i];
  const p = s.ph[i];
  let x = 0;
  let y = 0;
  let z = 0;
  if (layout === 0) {
    // dust cloud: fuzzy sphere, turbulent drift, slow spin
    const phi = a + t * 0.15;
    const r = Math.cbrt(rd) * 4.3;
    const ct = el;
    const st = Math.sqrt(Math.max(0, 1 - ct * ct));
    const drift = 0.3 * Math.sin(t * 0.6 + p * TAU);
    x = r * st * Math.cos(phi);
    y = r * ct + drift;
    z = r * st * Math.sin(phi);
  } else if (layout === 1) {
    // accretion disk: flat annulus, inner rings orbit faster
    const rr = 1.3 + rd * 3.6;
    const phi = a + (t * 1.1) / Math.sqrt(rr);
    const wob = 0.12 * Math.sin(t * 0.8 + p * TAU);
    x = rr * Math.cos(phi);
    y = el * 0.16 + wob;
    z = rr * Math.sin(phi);
  } else if (layout === 2) {
    // star: tight glowing sphere with surface churn
    const churn = 0.1 * Math.sin(t * 2.2 + p * TAU);
    const r = 0.7 + Math.cbrt(rd) * 0.8 + churn;
    const phi = a + t * 0.5;
    const ct = el;
    const st = Math.sqrt(Math.max(0, 1 - ct * ct));
    x = r * st * Math.cos(phi);
    y = r * ct;
    z = r * st * Math.sin(phi);
  } else if (layout === 3) {
    // supernova: expanding, pulsing concentric shells
    const shell = 1.4 + p * 3.4;
    const pulse = 0.55 + 0.6 * Math.sin(t * 1.6 - p * TAU * 2);
    const r = shell * Math.max(0.2, pulse);
    const phi = a + t * 0.15;
    const ct = el;
    const st = Math.sqrt(Math.max(0, 1 - ct * ct));
    x = r * st * Math.cos(phi);
    y = r * ct;
    z = r * st * Math.sin(phi);
  } else if (s.ring[i]) {
    // black hole: photon-ring halo encircling the dark core
    const phi = a + t * 0.4;
    const ringR = 1.7;
    x = ringR * Math.cos(phi);
    y = ringR * Math.sin(phi) * 0.85;
    z = Math.sin(t * 0.3 + p * TAU) * 0.15;
  } else {
    // black hole: thin, fast accretion disk outside the event horizon
    const rr = 1.6 + rd * 3.0;
    const phi = a + (t * 2.6) / Math.sqrt(rr);
    x = rr * Math.cos(phi);
    y = el * 0.1;
    z = rr * Math.sin(phi);
  }
  out.set(x, y, z);
}

// Writes the target colour for one particle in the given phase layout.
// Later phases push well above 1.0 so additive blending blooms toward white-hot.
// In light mode (normal blending) every phase uses the darkened UI accent so the
// dots stay legible on a light background instead of washing out to white.
function computeColor(layout, s, i, accent, light, out) {
  const p = s.ph[i];
  if (light) {
    out.copy(accent).multiplyScalar(0.7 + 0.3 * p);
    return;
  }
  if (layout === 0) out.copy(accent).multiplyScalar(0.55 + 0.2 * p);
  else if (layout === 1) out.copy(accent).multiplyScalar(0.85 + 0.35 * p);
  else if (layout === 2)
    out.copy(accent).multiplyScalar(2.4 + 0.6 * Math.sin(p * TAU));
  else if (layout === 3) out.copy(accent).multiplyScalar(2.9 + 1.4 * p);
  else if (s.ring[i]) out.setRGB(1.0, 0.85, 0.55).multiplyScalar(2.9);
  else out.setRGB(1.0, 0.5, 0.16).multiplyScalar(1.9 + 0.9 * p);
}

export default function SingularityViz({ tps }) {
  const containerRef = useRef(null);
  const tpsRef = useRef(tps);
  tpsRef.current = tps;

  const seeds = useMemo(() => makeSeeds(COUNT), []);
  const reduced = prefersReducedMotion();
  const { index } = singularityPhase(tps);
  const label = PHASES[index].label;

  // Re-run setup only when the reduced-motion phase changes; the animated path
  // sets up once and reads the latest tps from a ref.
  const staticKey = reduced ? index : 0;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.set(0, 3.4, 9);
    camera.lookAt(0, 0, 0);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      return undefined; // no WebGL available; skip silently
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const sprite = makeSprite();
    const material = new THREE.PointsMaterial({
      size: 0.14,
      map: sprite,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: isLightTheme() ? THREE.NormalBlending : THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const cA = new THREE.Color();
    const cB = new THREE.Color();
    const accent = new THREE.Color();
    let lastLight = null;

    const update = (t) => {
      const { index: idx, blend } = singularityPhase(tpsRef.current);
      const next = Math.min(idx + 1, LAST);
      const light = isLightTheme();
      // Additive glows on dark but washes out on light; swap to normal blending
      // and darkened accent dots when the theme flips.
      if (light !== lastLight) {
        material.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        material.needsUpdate = true;
        lastLight = light;
      }
      const { h, s, l } = accentHsl(tpsRef.current);
      const maxL = light ? 0.42 : 0.85;
      accent.setHSL(h / 360, s / 100, Math.min(maxL, l / 100));
      for (let i = 0; i < COUNT; i += 1) {
        computePosition(idx, seeds, i, t, vA);
        computePosition(next, seeds, i, t, vB);
        const j = i * 3;
        positions[j] = vA.x + (vB.x - vA.x) * blend;
        positions[j + 1] = vA.y + (vB.y - vA.y) * blend;
        positions[j + 2] = vA.z + (vB.z - vA.z) * blend;
        computeColor(idx, seeds, i, accent, light, cA);
        computeColor(next, seeds, i, accent, light, cB);
        colors[j] = cA.r + (cB.r - cA.r) * blend;
        colors[j + 1] = cA.g + (cB.g - cA.g) * blend;
        colors[j + 2] = cA.b + (cB.b - cA.b) * blend;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();

    let observer;
    if (typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(resize);
      observer.observe(container);
    }

    let rafId;
    if (reduced || typeof requestAnimationFrame !== 'function') {
      update(STATIC_TIME);
    } else {
      const now = () =>
        typeof performance !== 'undefined' ? performance.now() : Date.now();
      const start = now();
      const frame = () => {
        rafId = requestAnimationFrame(frame);
        update((now() - start) / 1000);
      };
      update(0);
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      geometry.dispose();
      material.dispose();
      sprite.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reduced, staticKey, seeds]);

  return (
    <figure className="singularity" aria-label={`AI singularity: ${label}`}>
      <div className="singularity__canvas" ref={containerRef} aria-hidden="true" />
      <figcaption className="singularity__label">{label}</figcaption>
    </figure>
  );
}
