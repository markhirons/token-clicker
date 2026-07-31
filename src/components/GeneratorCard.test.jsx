import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import GeneratorCard from './GeneratorCard.jsx';

const generator = {
  id: 'chatbot',
  name: 'Chatbot',
  blurb: 'From ELIZA (1966) to rule-based FAQ helpers.',
  baseTps: 1,
  owned: 2,
  cost: 1200,
};

describe('GeneratorCard', () => {
  it('shows the name, blurb, owned count and abbreviated cost', () => {
    render(<GeneratorCard generator={generator} balance={0} onBuy={() => {}} />);
    expect(screen.getByText('Chatbot')).toBeInTheDocument();
    expect(screen.getByText(/rule-based FAQ helpers/i)).toBeInTheDocument();
    expect(screen.getByText(/owned 2/)).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /buy · 1\.2K/i }),
    ).toBeInTheDocument();
  });

  it('disables the buy button when unaffordable', () => {
    render(<GeneratorCard generator={generator} balance={100} onBuy={() => {}} />);
    expect(screen.getByRole('button', { name: /buy/i })).toBeDisabled();
  });

  it('buys when affordable', async () => {
    const onBuy = vi.fn();
    render(
      <GeneratorCard generator={generator} balance={5000} onBuy={onBuy} />,
    );
    await userEvent.click(screen.getByRole('button', { name: /buy/i }));
    expect(onBuy).toHaveBeenCalledWith('chatbot');
  });
});
