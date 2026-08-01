// Decorative ASCII mascot that evolves with token production (tps).
// Static per stage — swaps frames as progression advances. Cosmetic only.
import { MASCOT_FRAMES } from '../data/mascot.js';
import { progressionStage } from '../services/progression.js';
import './ProgressionMascot.css';

export default function ProgressionMascot({ tps }) {
  const frame = MASCOT_FRAMES[progressionStage(tps)];

  return (
    <figure className="mascot" aria-label={`AI evolution: ${frame.label}`}>
      <pre className="mascot__art" aria-hidden="true">
        {frame.art}
      </pre>
      <figcaption className="mascot__label">{frame.label}</figcaption>
    </figure>
  );
}
