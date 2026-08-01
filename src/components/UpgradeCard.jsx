import { formatNumber } from '../services/format.js';

// A single click-power upgrade. The buy button disables when the upgrade is
// already owned, its prerequisite tier is not yet owned, or it is unaffordable.
export default function UpgradeCard({ upgrade, onBuyUpgrade }) {
  const { owned, unlocked, affordable } = upgrade;

  const buttonLabel = owned
    ? 'Owned'
    : !unlocked
      ? 'Locked'
      : `Buy · ${formatNumber(upgrade.cost)}`;

  return (
    <li className="upgrade-card" data-owned={owned || undefined}>
      <div className="upgrade-card__info">
        <span className="upgrade-card__name">
          {upgrade.name} <span className="upgrade-card__mult">×{upgrade.multiplier}</span>
        </span>
        <span className="upgrade-card__blurb">{upgrade.blurb}</span>
      </div>
      <button
        type="button"
        className="upgrade-card__buy"
        onClick={() => onBuyUpgrade(upgrade.id)}
        disabled={owned || !unlocked || !affordable}
      >
        {buttonLabel}
      </button>
    </li>
  );
}
