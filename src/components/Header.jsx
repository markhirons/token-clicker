import { formatNumber } from '../services/format.js';

// Top bar: current token balance and total production rate.
export default function Header({ balance, tps }) {
  return (
    <header className="header">
      <h1 className="header__title">AI Token Clicker</h1>
      <p className="header__balance">
        <strong>{formatNumber(Math.floor(balance))}</strong> tokens
      </p>
      <p className="header__tps">{formatNumber(tps)} tokens/sec</p>
    </header>
  );
}
