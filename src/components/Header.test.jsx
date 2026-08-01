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

  it('floors and shows the balance in full digits', () => {
    render(<Header balance={1234.9} tps={0} />);
    expect(screen.getByText('1,234')).toBeInTheDocument();
    expect(screen.getByText(/tokens$/)).toBeInTheDocument();
  });

  it('abbreviates the balance at a billion and beyond', () => {
    render(<Header balance={5_100_000_000} tps={0} />);
    expect(screen.getByText('5.1B')).toBeInTheDocument();
  });

  it('shows the production rate', () => {
    render(<Header balance={0} tps={3_400_000} />);
    expect(screen.getByText('3.4M tokens/sec')).toBeInTheDocument();
  });
});
