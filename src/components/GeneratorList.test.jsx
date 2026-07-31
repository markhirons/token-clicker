import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import GeneratorList from './GeneratorList.jsx';

const generators = [
  {
    id: 'autocomplete',
    name: 'Autocomplete',
    blurb: 'IDE autocomplete.',
    baseTps: 0.1,
    owned: 0,
    cost: 15,
  },
  {
    id: 'chatbot',
    name: 'Chatbot',
    blurb: 'A chatbot.',
    baseTps: 1,
    owned: 1,
    cost: 100,
  },
];

describe('GeneratorList', () => {
  it('renders a card for each generator', () => {
    render(
      <GeneratorList generators={generators} balance={0} onBuy={() => {}} />,
    );
    expect(screen.getByText('Autocomplete')).toBeInTheDocument();
    expect(screen.getByText('Chatbot')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });
});
