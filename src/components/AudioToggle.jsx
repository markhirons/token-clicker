import { useState } from 'react';
import { isAudioMuted, toggleAudioMuted } from '../services/audio.js';

// Small toggle to mute/unmute the click sound. Preference persists.
export default function AudioToggle() {
  const [muted, setMuted] = useState(isAudioMuted());
  const handleToggle = () => setMuted(toggleAudioMuted());
  const label = muted ? 'Enable sound' : 'Disable sound';

  return (
    <button
      type="button"
      className="audio-toggle"
      onClick={handleToggle}
      aria-pressed={muted}
      aria-label={label}
      title={label}
    >
      <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
    </button>
  );
}
