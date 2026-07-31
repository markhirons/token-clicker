import './App.css';
import Header from './components/Header.jsx';
import ClickZone from './components/ClickZone.jsx';
import GeneratorList from './components/GeneratorList.jsx';
import { useGameState } from './hooks/useGameState.js';

export default function App() {
  const { balance, tps, generators, onClick, onBuy, onReset } = useGameState();

  return (
    <main className="app">
      <Header balance={balance} tps={tps} />
      <ClickZone onClick={onClick} />
      <GeneratorList generators={generators} balance={balance} onBuy={onBuy} />
      <button type="button" className="reset" onClick={onReset}>
        Reset progress
      </button>
    </main>
  );
}
