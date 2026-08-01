import { useEffect } from 'react';

const TOAST_MS = 4000; // how long each unlock toast stays on screen

// A single self-dismissing achievement-unlock toast.
function Toast({ achievement, onDismiss }) {
  useEffect(() => {
    const id = setTimeout(() => onDismiss(achievement.id), TOAST_MS);
    return () => clearTimeout(id);
  }, [achievement.id, onDismiss]);

  return (
    <li className="achievement-toast" role="status">
      <span className="achievement-toast__badge" aria-hidden="true">
        🏆
      </span>
      <div className="achievement-toast__text">
        <span className="achievement-toast__label">Achievement unlocked</span>
        <span className="achievement-toast__name">{achievement.name}</span>
      </div>
    </li>
  );
}

// Stack of active unlock toasts.
export default function AchievementToast({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <ul className="achievement-toasts" aria-live="polite">
      {toasts.map((achievement) => (
        <Toast
          key={achievement.id}
          achievement={achievement}
          onDismiss={onDismiss}
        />
      ))}
    </ul>
  );
}
