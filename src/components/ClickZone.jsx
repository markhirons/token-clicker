// The big manual-click target. Each click earns clickPower tokens.
export default function ClickZone({ onClick }) {
  return (
    <button type="button" className="click-zone" onClick={onClick}>
      <span className="click-zone__emoji" aria-hidden="true">
        🧠
      </span>
      <span className="click-zone__label">Generate a token</span>
    </button>
  );
}
