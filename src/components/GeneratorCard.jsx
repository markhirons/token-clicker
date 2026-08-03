import { canAfford } from '../services/gameEngine.js';
import { formatNumber } from '../services/format.js';

// A single buyable generator: name, cost, owned count, and flavor blurb.
// The buy button disables when the player cannot afford the next unit. A square
// icon button on the left upgrades the generator (up to maxLevel), multiplying
// its output; it disables when maxed or unaffordable.
export default function GeneratorCard({ generator, balance, onBuy, onUpgradeGenerator }) {
  const affordable = canAfford(balance, generator.cost);
  const { level, maxLevel, maxed, multiplier, upgradeCost, upgradeAffordable } =
    generator;

  const upgradeTitle = maxed
    ? `${generator.name} fully upgraded (×${multiplier})`
    : `Upgrade ${generator.name} to ×${multiplier * 2} · ${formatNumber(upgradeCost)}`;

  return (
    <li className="generator-card">
      <button
        type="button"
        className="generator-card__upgrade"
        onClick={() => onUpgradeGenerator(generator.id)}
        disabled={maxed || !upgradeAffordable}
        title={upgradeTitle}
        aria-label={upgradeTitle}
      >
        <span className="generator-card__icon" aria-hidden="true">
          {generator.icon}
        </span>
        <span className="generator-card__level">
          {maxed ? 'MAX' : `${level}/${maxLevel}`}
        </span>
      </button>
      <div className="generator-card__info">
        <span className="generator-card__name">
          {generator.name}
          {multiplier > 1 && (
            <span className="generator-card__mult"> ×{multiplier}</span>
          )}
        </span>
        <span className="generator-card__blurb">{generator.blurb}</span>
        <span className="generator-card__stats">
          {formatNumber(generator.effectiveTps)} tps each · owned{' '}
          {generator.owned}
        </span>
      </div>
      <button
        type="button"
        className="generator-card__buy"
        onClick={() => onBuy(generator.id)}
        disabled={!affordable}
      >
        Buy · {formatNumber(generator.cost)}
      </button>
    </li>
  );
}
