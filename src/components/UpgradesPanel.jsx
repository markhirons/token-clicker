import UpgradeCard from './UpgradeCard.jsx';

// The click-power upgrade shop: a docked column of tiered upgrades.
export default function UpgradesPanel({ upgrades, onBuyUpgrade }) {
  return (
    <aside className="upgrades" aria-label="Click-power upgrades">
      <h2 className="upgrades__title">&gt; upgrades</h2>
      <ul className="upgrade-list">
        {upgrades.map((upgrade) => (
          <UpgradeCard
            key={upgrade.id}
            upgrade={upgrade}
            onBuyUpgrade={onBuyUpgrade}
          />
        ))}
      </ul>
    </aside>
  );
}
