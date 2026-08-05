import { useEffect, useState } from 'react';
import './App.css';
import Header from './components/Header.jsx';
import ClickZone from './components/ClickZone.jsx';
import GeneratorList from './components/GeneratorList.jsx';
import SingularityViz from './components/SingularityViz.jsx';
import AchievementToast from './components/AchievementToast.jsx';
import AchievementsPanel from './components/AchievementsPanel.jsx';
import TerminalBackground from './components/TerminalBackground.jsx';
import GoldenToken from './components/GoldenToken.jsx';
import AudioToggle from './components/AudioToggle.jsx';
import DevPanel from './components/DevPanel.jsx';
import { useGameState } from './hooks/useGameState.js';
import { useAccentTheme } from './hooks/useAccentTheme.js';

// Type this sequence (with no text field focused) to reveal the dev panel.
const DEV_SEQUENCE = 'dev';

export default function App() {
  const {
    balance,
    tps,
    clickPower,
    frenzyActive,
    golden,
    generators,
    achievements,
    toasts,
    dismissToast,
    onClick,
    onBuy,
    onUpgradeGenerator,
    onGoldenClick,
    onReset,
    dev,
  } = useGameState();
  const [devOpen, setDevOpen] = useState(false);
  const [achievementsOpen, setAchievementsOpen] = useState(false);

  useAccentTheme(tps);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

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
      <GoldenToken golden={golden} onClick={onGoldenClick} />
      <div className={`app${frenzyActive ? ' app--frenzy' : ''}`}>
        <Header balance={balance} tps={tps} />
        {/* ThemeToggle (light mode) hidden for now. */}
        <button
          type="button"
          className="achievements-toggle"
          onClick={() => setAchievementsOpen(true)}
          aria-label={`Achievements (${unlockedCount} of ${achievements.length} unlocked)`}
        >
          🏆 {unlockedCount}/{achievements.length}
        </button>
        <div className="stage">
          <SingularityViz tps={tps} />
          <ClickZone onClick={onClick} clickPower={clickPower} />
          {frenzyActive && (
            <div className="frenzy-banner" role="status">
              ✨ CLICK FRENZY ×10 ✨
            </div>
          )}
          {/* UpgradesPanel hidden for now. */}
        </div>
        <aside className="shop" aria-label="Generators">
          <div className="shop__controls">
            <button type="button" className="reset" onClick={onReset}>
              Reset progress
            </button>
            <AudioToggle />
          </div>
          <h2 className="shop__title">&gt; generators</h2>
          <GeneratorList
            generators={generators}
            balance={balance}
            onBuy={onBuy}
            onUpgradeGenerator={onUpgradeGenerator}
          />
        </aside>
      </div>
      <AchievementToast toasts={toasts} onDismiss={dismissToast} />
      {achievementsOpen && (
        <AchievementsPanel
          achievements={achievements}
          onClose={() => setAchievementsOpen(false)}
        />
      )}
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
