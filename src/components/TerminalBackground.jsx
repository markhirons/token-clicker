import { useEffect, useRef } from 'react';
import { CORPUS_TEXT } from '../data/corpus.js';
import {
  coherenceForOwned,
  emissionRate,
  nextToken,
  tokenize,
} from '../services/terminalStream.js';
import './TerminalBackground.css';

// Viewport-fit caps that keep DOM work bounded regardless of tps.
const MAX_LINES = 60; // scrolling window height, in lines (fills tall viewports)
const FALLBACK_LINE_CHARS = 80; // used until the column can be measured
const MONOSPACE_CHAR_RATIO = 0.6; // approx advance width per char, in em
const MAX_TOKENS_PER_FRAME = MAX_LINES * 12; // guards against long tab-away gaps

// Decorative CRT terminal that streams tokens from a public-domain story.
// Speed scales with `tps`; coherence scales with the highest tier owned.
// The hot loop runs outside React state (requestAnimationFrame + refs) so no
// re-render happens per token. Purely cosmetic: aria-hidden, pointer-events none.
export default function TerminalBackground({ tps, generators }) {
  const textRef = useRef(null);
  const screenRef = useRef(null);

  // Latest props for the animation loop without re-subscribing each render.
  const tpsRef = useRef(tps);
  tpsRef.current = tps;
  const generatorsRef = useRef(generators);
  generatorsRef.current = generators;

  useEffect(() => {
    const tokens = tokenize(CORPUS_TEXT);
    const lines = ['']; // capped scrolling buffer; last entry is the live line
    let stream = { tokens, pointer: 0 };
    let accumulator = 0;

    // Fit the logical line width to the rendered column so lines fill fully
    // instead of wrapping and leaving short remainder lines.
    let maxLineChars = FALLBACK_LINE_CHARS;
    const computeMaxLineChars = () => {
      const el = screenRef.current;
      if (!el) return maxLineChars;
      const style = window.getComputedStyle(el);
      const fontSize = parseFloat(style.fontSize) || 15;
      const padding =
        (parseFloat(style.paddingLeft) || 0) +
        (parseFloat(style.paddingRight) || 0);
      const available = el.clientWidth - padding;
      const charWidth = fontSize * MONOSPACE_CHAR_RATIO;
      if (!(available > 0) || !(charWidth > 0)) return maxLineChars;
      return Math.max(20, Math.floor(available / charWidth) - 1);
    };
    maxLineChars = computeMaxLineChars();

    const render = () => {
      if (textRef.current) textRef.current.textContent = lines.join('\n');
    };

    const pushToken = (token) => {
      const line = lines[lines.length - 1];
      const candidate = line.length === 0 ? token : `${line} ${token}`;
      if (candidate.length > maxLineChars) {
        lines.push(token);
      } else {
        lines[lines.length - 1] = candidate;
      }
      while (lines.length > MAX_LINES) lines.shift();
    };

    const emit = (count) => {
      const coherence = coherenceForOwned(generatorsRef.current);
      for (let i = 0; i < count; i += 1) {
        const { token, nextState } = nextToken(stream, coherence);
        stream = nextState;
        if (token) pushToken(token);
      }
      render();
    };

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    // Reduced motion: render a single static, faint fill and don't animate.
    if (reduceMotion) {
      emit(MAX_LINES * 8);
      return undefined;
    }

    const onResize = () => {
      maxLineChars = computeMaxLineChars();
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    let lastTime = performance.now();
    const loop = (now) => {
      const dtSeconds = (now - lastTime) / 1000;
      lastTime = now;
      accumulator += emissionRate(tpsRef.current) * dtSeconds;

      const whole = Math.floor(accumulator);
      if (whole > 0) {
        accumulator -= whole;
        emit(Math.min(whole, MAX_TOKENS_PER_FRAME));
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="terminal-bg" aria-hidden="true">
      <pre ref={screenRef} className="terminal-bg__screen">
        <span className="terminal-bg__content">
          <span ref={textRef} className="terminal-bg__text" />
          <span className="terminal-bg__cursor" />
        </span>
      </pre>
      <div className="terminal-bg__scanlines" />
    </div>
  );
}
