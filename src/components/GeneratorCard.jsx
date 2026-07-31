import { canAfford } from '../services/gameEngine.js';

// A single buyable generator: name, cost, owned count, and flavor blurb.
// The buy button disables when the player cannot afford the next unit.
export default function GeneratorCard({ generator, balance, onBuy }) {
  const affordable = canAfford(balance, generator.cost);

  return (
    <li className="generator-card">
      <div className="generator-card__info">
        <span className="generator-card__name">{generator.name}</span>
        <span className="generator-card__blurb">{generator.blurb}</span>
        <span className="generator-card__stats">
          {generator.baseTps.toLocaleString()} tps each · owned{' '}
          {generator.owned}
        </span>
      </div>
      <button
        type="button"
        className="generator-card__buy"
        onClick={() => onBuy(generator.id)}
        disabled={!affordable}
      >
        Buy · {generator.cost.toLocaleString()}
      </button>
    </li>
  );
}
