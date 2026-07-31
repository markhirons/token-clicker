import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import App from './App.jsx';

describe('App', () => {
  it('renders the game title', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /ai token clicker/i }),
    ).toBeInTheDocument();
  });
});
