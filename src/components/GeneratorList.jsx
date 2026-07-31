import GeneratorCard from './GeneratorCard.jsx';

// Renders the full list of generators the player can buy.
export default function GeneratorList({ generators, balance, onBuy }) {
  return (
    <ul className="generator-list">
      {generators.map((generator) => (
        <GeneratorCard
          key={generator.id}
          generator={generator}
          balance={balance}
          onBuy={onBuy}
        />
      ))}
    </ul>
  );
}
