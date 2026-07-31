import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Header from './Header.jsx';

describe('Header', () => {
  it('renders the game title', () => {
    render(<Header balance={0} tps={0} />);
    expect(
      screen.getByRole('heading', { name: /ai token clicker/i }),
    ).toBeInTheDocument();
  });

  it('floors and abbreviates the balance', () => {
    render(<Header balance={1234.9} tps={0} />);
    expect(screen.getByText('1.2K')).toBeInTheDocument();
    expect(screen.getByText(/tokens$/)).toBeInTheDocument();
  });

  it('shows the production rate', () => {
    render(<Header balance={0} tps={3_400_000} />);
    expect(screen.getByText('3.4M tokens/sec')).toBeInTheDocument();
  });
});
