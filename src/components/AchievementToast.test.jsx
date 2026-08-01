import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AchievementToast from './AchievementToast.jsx';

const toast = {
  id: 'hello-world',
  name: 'Hello, World',
  description: 'Earn your first token.',
};

describe('AchievementToast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders nothing when there are no toasts', () => {
    const { container } = render(
      <AchievementToast toasts={[]} onDismiss={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows the unlocked achievement name', () => {
    render(<AchievementToast toasts={[toast]} onDismiss={() => {}} />);
    expect(screen.getByText('Hello, World')).toBeInTheDocument();
    expect(screen.getByText(/achievement unlocked/i)).toBeInTheDocument();
  });

  it('auto-dismisses after its timeout', () => {
    const onDismiss = vi.fn();
    render(<AchievementToast toasts={[toast]} onDismiss={onDismiss} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(onDismiss).toHaveBeenCalledWith('hello-world');
  });
});
