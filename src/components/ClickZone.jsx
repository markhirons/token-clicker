// The big manual-click target, styled as a mechanical keyboard keycap.
// Each click earns clickPower tokens and plays a synthesized key click.

// Shared audio context, created lazily on first user interaction so browsers
// don't block it. Guarded so non-browser test envs (jsdom) simply stay silent.
let audioContext = null;

function playKeyClick() {
  const AudioCtx =
    typeof window !== 'undefined' &&
    (window.AudioContext || window.webkitAudioContext);
  if (!AudioCtx) return;

  try {
    audioContext = audioContext ?? new AudioCtx();
    if (audioContext.state === 'suspended') audioContext.resume();

    const ctx = audioContext;
    const now = ctx.currentTime;

    // Sharp click transient: a short, fast-decaying band-passed noise burst.
    const noiseDuration = 0.05;
    const buffer = ctx.createBuffer(
      1,
      Math.floor(ctx.sampleRate * noiseDuration),
      ctx.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      const decay = (1 - i / data.length) ** 3;
      data[i] = (Math.random() * 2 - 1) * decay;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 2600;
    bandpass.Q.value = 0.9;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;
    noise.connect(bandpass).connect(noiseGain).connect(ctx.destination);
    noise.start(now);

    // Low "thock" body for a mechanical feel.
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.05);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.22, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(oscGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  } catch {
    // Audio is a nice-to-have; never let it break the click.
  }
}

export default function ClickZone({ onClick }) {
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
    </button>
  );
}
