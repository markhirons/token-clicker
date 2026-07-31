// Top bar: current token balance and total production rate.
export default function Header({ balance, tps }) {
  return (
    <header className="header">
      <h1 className="header__title">AI Token Clicker</h1>
      <p className="header__balance">
        <strong>{Math.floor(balance).toLocaleString()}</strong> tokens
      </p>
      <p className="header__tps">{tps.toLocaleString()} tokens/sec</p>
    </header>
  );
}
