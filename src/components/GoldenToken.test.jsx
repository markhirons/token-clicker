import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import GoldenToken from './GoldenToken.jsx';

describe('GoldenToken', () => {
  it('renders nothing when there is no golden token', () => {
    const { container } = render(
      <GoldenToken golden={null} onClick={() => {}} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders a clickable token and reports clicks', async () => {
    const onClick = vi.fn();
    render(
      <GoldenToken golden={{ id: 1, left: 40 }} onClick={onClick} />,
    );
    const button = screen.getByRole('button', { name: /golden token/i });
    await userEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('positions the token at the given horizontal offset', () => {
    render(<GoldenToken golden={{ id: 1, left: 40 }} onClick={() => {}} />);
    expect(screen.getByRole('button', { name: /golden token/i })).toHaveStyle({
      left: '40%',
    });
  });
});
