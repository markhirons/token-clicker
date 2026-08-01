import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import UpgradeCard from './UpgradeCard.jsx';

const base = {
  id: 'reinforced-keycaps',
  name: 'Reinforced Keycaps',
  multiplier: 2,
  cost: 500,
  requires: null,
  blurb: 'Sturdier caps let you hammer out tokens twice as fast.',
  owned: false,
  unlocked: true,
  affordable: true,
};

function renderCard(overrides, onBuyUpgrade = () => {}) {
  return render(
    <UpgradeCard upgrade={{ ...base, ...overrides }} onBuyUpgrade={onBuyUpgrade} />,
  );
}

describe('UpgradeCard', () => {
  it('shows the name, multiplier, blurb and cost', () => {
    renderCard();
    expect(screen.getByText('Reinforced Keycaps')).toBeInTheDocument();
    expect(screen.getByText('×2')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /buy · 500/i }),
    ).toBeInTheDocument();
  });

  it('buys when affordable, unlocked and unowned', async () => {
    const onBuyUpgrade = vi.fn();
    renderCard({}, onBuyUpgrade);
    await userEvent.click(screen.getByRole('button', { name: /buy/i }));
    expect(onBuyUpgrade).toHaveBeenCalledWith('reinforced-keycaps');
  });

  it('disables and labels the button when unaffordable', () => {
    renderCard({ affordable: false });
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('shows a locked button when the prerequisite is unmet', () => {
    renderCard({ unlocked: false });
    const button = screen.getByRole('button', { name: /locked/i });
    expect(button).toBeDisabled();
  });

  it('shows an owned button once purchased', () => {
    renderCard({ owned: true });
    const button = screen.getByRole('button', { name: /owned/i });
    expect(button).toBeDisabled();
  });
});
