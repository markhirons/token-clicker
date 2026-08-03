import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import GeneratorCard from './GeneratorCard.jsx';

const generator = {
  id: 'chatbot',
  name: 'Chatbot',
  icon: '💬',
  blurb: 'From ELIZA (1966) to rule-based FAQ helpers.',
  baseTps: 1,
  owned: 2,
  cost: 1200,
  level: 0,
  maxLevel: 5,
  multiplier: 1,
  effectiveTps: 1,
  upgradeCost: 1500,
  maxed: false,
  upgradeAffordable: false,
};

const noop = () => {};

describe('GeneratorCard', () => {
  it('shows the name, blurb, owned count and abbreviated cost', () => {
    render(
      <GeneratorCard
        generator={generator}
        balance={0}
        onBuy={noop}
        onUpgradeGenerator={noop}
      />,
    );
    expect(screen.getByText('Chatbot')).toBeInTheDocument();
    expect(screen.getByText(/rule-based FAQ helpers/i)).toBeInTheDocument();
    expect(screen.getByText(/owned 2/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /buy · 1\.2K/i }),
    ).toBeInTheDocument();
  });

  it('disables the buy button when unaffordable', () => {
    render(
      <GeneratorCard
        generator={generator}
        balance={100}
        onBuy={noop}
        onUpgradeGenerator={noop}
      />,
    );
    expect(screen.getByRole('button', { name: /buy/i })).toBeDisabled();
  });

  it('buys when affordable', async () => {
    const onBuy = vi.fn();
    render(
      <GeneratorCard
        generator={generator}
        balance={5000}
        onBuy={onBuy}
        onUpgradeGenerator={noop}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: /buy/i }));
    expect(onBuy).toHaveBeenCalledWith('chatbot');
  });

  it('disables the upgrade button when unaffordable', () => {
    render(
      <GeneratorCard
        generator={generator}
        balance={0}
        onBuy={noop}
        onUpgradeGenerator={noop}
      />,
    );
    expect(
      screen.getByRole('button', { name: /upgrade chatbot/i }),
    ).toBeDisabled();
  });

  it('upgrades when affordable', async () => {
    const onUpgradeGenerator = vi.fn();
    render(
      <GeneratorCard
        generator={{ ...generator, upgradeAffordable: true }}
        balance={5000}
        onBuy={noop}
        onUpgradeGenerator={onUpgradeGenerator}
      />,
    );
    await userEvent.click(
      screen.getByRole('button', { name: /upgrade chatbot/i }),
    );
    expect(onUpgradeGenerator).toHaveBeenCalledWith('chatbot');
  });

  it('shows the current multiplier and level once upgraded', () => {
    render(
      <GeneratorCard
        generator={{ ...generator, level: 2, multiplier: 4, effectiveTps: 4 }}
        balance={0}
        onBuy={noop}
        onUpgradeGenerator={noop}
      />,
    );
    expect(screen.getByText('×4')).toBeInTheDocument();
    expect(screen.getByText('2/5')).toBeInTheDocument();
  });

  it('shows MAX and disables the upgrade button when fully upgraded', () => {
    render(
      <GeneratorCard
        generator={{
          ...generator,
          level: 5,
          multiplier: 32,
          maxed: true,
          upgradeCost: null,
          upgradeAffordable: false,
        }}
        balance={1e12}
        onBuy={noop}
        onUpgradeGenerator={noop}
      />,
    );
    expect(screen.getByText('MAX')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /fully upgraded/i }),
    ).toBeDisabled();
  });
});

