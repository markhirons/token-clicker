import GeneratorCard from './GeneratorCard.jsx';

// Renders the full list of generators the player can buy.
export default function GeneratorList({
  generators,
  balance,
  onBuy,
  onUpgradeGenerator,
}) {
  return (
    <ul className="generator-list">
      {generators.map((generator) => (
        <GeneratorCard
          key={generator.id}
          generator={generator}
          balance={balance}
          onBuy={onBuy}
          onUpgradeGenerator={onUpgradeGenerator}
        />
      ))}
    </ul>
  );
}
