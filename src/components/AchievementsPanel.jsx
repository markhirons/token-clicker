// Modal list of every achievement with its locked/unlocked state.
export default function AchievementsPanel({ achievements, onClose }) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <div
      className="achievements-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Achievements"
      onClick={onClose}
    >
      <div
        className="achievements-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="achievements-panel__header">
          <h2 className="achievements-panel__title">
            &gt; achievements ({unlockedCount}/{achievements.length})
          </h2>
          <button
            type="button"
            className="achievements-panel__close"
            onClick={onClose}
            aria-label="Close achievements"
          >
            ✕
          </button>
        </header>
        <ul className="achievement-list">
          {achievements.map((achievement) => (
            <li
              key={achievement.id}
              className="achievement-item"
              data-unlocked={achievement.unlocked || undefined}
            >
              <span className="achievement-item__badge" aria-hidden="true">
                {achievement.unlocked ? '🏆' : '🔒'}
              </span>
              <div className="achievement-item__text">
                <span className="achievement-item__name">
                  {achievement.name}
                </span>
                <span className="achievement-item__desc">
                  {achievement.description}
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
