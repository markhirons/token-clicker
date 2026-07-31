import { useState } from 'react';
import { GENERATORS } from '../data/generators.js';
import { formatNumber } from '../services/format.js';
import './DevPanel.css';

// Dev-only control panel for testing later game stages. Revealed via a typed
// sequence in App. Manipulates game state only through the injected `dev` api,
// so all mutations stay pure and immutable.
export default function DevPanel({ dev, generators, balance, onClose }) {
  const [customTokens, setCustomTokens] = useState('');
  const [presetTier, setPresetTier] = useState(GENERATORS.length - 1);

  const addCustom = () => {
    const amount = Number(customTokens);
    if (Number.isFinite(amount) && amount > 0) dev.addTokens(amount);
  };

  return (
    <aside className="dev-panel" aria-label="Developer tools">
      <header className="dev-panel__header">
        <span className="dev-panel__title">🛠 Dev Mode</span>
        <button
          type="button"
          className="dev-panel__close"
          onClick={onClose}
          aria-label="Close dev panel"
        >
          ✕
        </button>
      </header>

      <p className="dev-panel__balance">Balance: {formatNumber(balance)}</p>

      <section className="dev-panel__section">
        <h3 className="dev-panel__heading">Add tokens</h3>
        <div className="dev-panel__row">
          <button type="button" onClick={() => dev.addTokens(1e6)}>
            +1M
          </button>
          <button type="button" onClick={() => dev.addTokens(1e9)}>
            +1B
          </button>
          <button type="button" onClick={() => dev.addTokens(1e12)}>
            +1T
          </button>
        </div>
        <div className="dev-panel__row">
          <input
            type="number"
            min="0"
            placeholder="Custom amount"
            value={customTokens}
            onChange={(e) => setCustomTokens(e.target.value)}
          />
          <button type="button" onClick={addCustom}>
            Add
          </button>
        </div>
      </section>

      <section className="dev-panel__section">
        <h3 className="dev-panel__heading">Jump to stage</h3>
        <div className="dev-panel__row">
          <select
            value={presetTier}
            onChange={(e) => setPresetTier(Number(e.target.value))}
            aria-label="Preset tier"
          >
            {GENERATORS.map((generator, index) => (
              <option key={generator.id} value={index}>
                {index + 1}. up to {generator.name}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => dev.preset(presetTier)}>
            Apply
          </button>
        </div>
        <div className="dev-panel__row">
          <button
            type="button"
            className="dev-panel__max"
            onClick={dev.maxAll}
          >
            Max out everything
          </button>
        </div>
      </section>

      <section className="dev-panel__section">
        <h3 className="dev-panel__heading">Generators</h3>
        <ul className="dev-panel__generators">
          {generators.map((generator) => (
            <li key={generator.id} className="dev-panel__generator">
              <span className="dev-panel__gen-name">{generator.name}</span>
              <input
                type="number"
                min="0"
                className="dev-panel__gen-count"
                value={generator.owned}
                onChange={(e) =>
                  dev.setOwned(generator.id, Number(e.target.value))
                }
                aria-label={`${generator.name} owned count`}
              />
              <button type="button" onClick={() => dev.grant(generator.id)}>
                +1 free
              </button>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
