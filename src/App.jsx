import { useEffect, useState } from 'react';
import './App.css';
import Header from './components/Header.jsx';
import ClickZone from './components/ClickZone.jsx';
import GeneratorList from './components/GeneratorList.jsx';
import TerminalBackground from './components/TerminalBackground.jsx';
import AudioToggle from './components/AudioToggle.jsx';
import DevPanel from './components/DevPanel.jsx';
import { useGameState } from './hooks/useGameState.js';

// Type this sequence (with no text field focused) to reveal the dev panel.
const DEV_SEQUENCE = 'dev';

export default function App() {
  const { balance, tps, generators, onClick, onBuy, onReset, dev } =
    useGameState();
  const [devOpen, setDevOpen] = useState(false);

  // Reveal the dev panel when the secret sequence is typed.
  useEffect(() => {
    let typed = '';
    const isTextTarget = (target) =>
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

    const onKeyDown = (event) => {
      if (event.key.length !== 1 || isTextTarget(event.target)) return;
      typed = (typed + event.key.toLowerCase()).slice(-DEV_SEQUENCE.length);
      if (typed === DEV_SEQUENCE) setDevOpen(true);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <TerminalBackground tps={tps} generators={generators} />
      <div className="app">
        <Header balance={balance} tps={tps} />
        <AudioToggle />
        <div className="stage">
          <ClickZone onClick={onClick} />
        </div>
        <aside className="shop" aria-label="Generators">
          <h2 className="shop__title">&gt; generators</h2>
          <GeneratorList
            generators={generators}
            balance={balance}
            onBuy={onBuy}
          />
        </aside>
        <button type="button" className="reset" onClick={onReset}>
          Reset progress
        </button>
      </div>
      {devOpen && (
        <DevPanel
          dev={dev}
          generators={generators}
          balance={balance}
          onClose={() => setDevOpen(false)}
        />
      )}
    </>
  );
}
