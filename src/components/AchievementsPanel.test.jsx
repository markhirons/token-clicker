import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import AchievementsPanel from './AchievementsPanel.jsx';

const achievements = [
  {
    id: 'hello-world',
    name: 'Hello, World',
    description: 'Earn your first token.',
    unlocked: true,
    unlockedAt: 123,
  },
  {
    id: 'warming-up',
    name: 'Warming Up',
    description: 'Earn 1K tokens all-time.',
    unlocked: false,
    unlockedAt: null,
  },
];

describe('AchievementsPanel', () => {
  it('lists achievements with an unlocked count', () => {
    render(<AchievementsPanel achievements={achievements} onClose={() => {}} />);
    expect(screen.getByText(/achievements \(1\/2\)/i)).toBeInTheDocument();
    expect(screen.getByText('Hello, World')).toBeInTheDocument();
    expect(screen.getByText('Warming Up')).toBeInTheDocument();
  });

  it('closes when the close button is clicked', async () => {
    const onClose = vi.fn();
    render(<AchievementsPanel achievements={achievements} onClose={onClose} />);
    await userEvent.click(
      screen.getByRole('button', { name: /close achievements/i }),
    );
    expect(onClose).toHaveBeenCalled();
  });
});
