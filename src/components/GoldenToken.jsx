import { useEffect, useRef } from 'react';
import { isAudioMuted } from '../services/audio.js';
import './GoldenToken.css';

// A clickable golden token that drifts down through the terminal stream. When
// present it grants a 10s click frenzy on click. Purely a bonus prize layer:
// it sits above the decorative terminal so it can receive clicks.
export default function GoldenToken({ golden, onClick }) {
  const buttonRef = useRef(null);

  // Re-trigger the drift animation each time a new token appears.
  useEffect(() => {
    const el = buttonRef.current;
    if (!el || !golden) return;
    el.style.animation = 'none';
    // Force reflow so the animation restarts for the new token.
    void el.offsetWidth;
    el.style.animation = '';
  }, [golden]);

  if (!golden) return null;

  const handleClick = () => {
    if (!isAudioMuted() && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(30);
    }
    onClick();
  };

  return (
    <button
      key={golden.id}
      ref={buttonRef}
      type="button"
      className="golden-token"
      style={{ left: `${golden.left}%` }}
      onClick={handleClick}
      aria-label="Golden token — click for a click frenzy"
      title="Click for a click frenzy!"
    >
      <span aria-hidden="true">✨</span>
    </button>
  );
}
