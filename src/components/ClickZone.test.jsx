import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import ClickZone from './ClickZone.jsx';

describe('ClickZone', () => {
  it('renders a labelled click target', () => {
    render(<ClickZone onClick={() => {}} />);
    expect(
      screen.getByRole('button', { name: /generate a token/i }),
    ).toBeInTheDocument();
  });

  it('calls onClick when pressed', async () => {
    const onClick = vi.fn();
    render(<ClickZone onClick={onClick} />);
    await userEvent.click(
      screen.getByRole('button', { name: /generate a token/i }),
    );
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
