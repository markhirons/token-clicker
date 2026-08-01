// The big manual-click target, styled as a mechanical keyboard keycap.
// Each click earns clickPower tokens and plays a synthesized key click.
import { isAudioMuted } from '../services/audio.js';
import { formatNumber } from '../services/format.js';

// Shared audio context, created lazily on first user interaction so browsers
// don't block it. Guarded so non-browser test envs (jsdom) simply stay silent.
let audioContext = null;

function playKeyClick() {
  if (isAudioMuted()) return;

  const AudioCtx =
    typeof window !== 'undefined' &&
    (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) return;

  try {
    audioContext = audioContext ?? new AudioCtx();
    if (audioContext.state === 'suspended') audioContext.resume();

    const ctx = audioContext;
    const now = ctx.currentTime;
    const rand = (min, max) => min + Math.random() * (max - min);

    // Short, fast-decaying noise burst used for the click and bottom-out hits.
    const noiseBurst = (start, duration, curve) => {
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) {
        const decay = (1 - i / length) ** curve;
        data[i] = (Math.random() * 2 - 1) * decay;
      }
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.start(start);
      return source;
    };

    // 1) Actuation click — very short, bright, high-passed tick (the switch snap).
    const click = noiseBurst(now, rand(0.006, 0.01), 2.5);
    const clickHp = ctx.createBiquadFilter();
    clickHp.type = 'highpass';
    clickHp.frequency.value = rand(3500, 4500);
    const clickGain = ctx.createGain();
    clickGain.gain.value = 0.5;
    click.connect(clickHp).connect(clickGain).connect(ctx.destination);

    // 2) Bottom-out clack — slightly later, broader noise as the keycap lands.
    const clackStart = now + rand(0.008, 0.014);
    const clack = noiseBurst(clackStart, rand(0.02, 0.03), 3);
    const clackBp = ctx.createBiquadFilter();
    clackBp.type = 'bandpass';
    clackBp.frequency.value = rand(1600, 2200);
    clackBp.Q.value = 0.7;
    const clackGain = ctx.createGain();
    clackGain.gain.value = 0.3;
    clack.connect(clackBp).connect(clackGain).connect(ctx.destination);

    // 3) Keycap/case resonance — short low-mid "thock" body at bottom-out.
    const bodyFreq = rand(220, 300);
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(bodyFreq, clackStart);
    body.frequency.exponentialRampToValueAtTime(
      bodyFreq * 0.6,
      clackStart + 0.05,
    );
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, clackStart);
    bodyGain.gain.exponentialRampToValueAtTime(0.18, clackStart + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, clackStart + 0.06);
    body.connect(bodyGain).connect(ctx.destination);
    body.start(clackStart);
    body.stop(clackStart + 0.07);
  } catch {
    // Audio is a nice-to-have; never let it break the click.
  }
}

export default function ClickZone({ onClick, clickPower = 1 }) {
  const handleClick = () => {
    playKeyClick();
    onClick();
  };

  return (
    <button type="button" className="click-zone" onClick={handleClick}>
      <span className="click-zone__emoji" aria-hidden="true">
        ✨
      </span>
      <span className="click-zone__label">Generate a token</span>
      <span className="click-zone__power">+{formatNumber(clickPower)} / click</span>
    </button>
  );
}
