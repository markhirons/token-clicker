import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import TerminalBackground from './TerminalBackground.jsx';

describe('TerminalBackground', () => {
  const generators = [{ id: 'autocomplete', owned: 0 }];

  it('renders as a decorative, non-interactive background', () => {
    const { container } = render(
      <TerminalBackground tps={0} generators={generators} />,
    );
    const root = container.querySelector('.terminal-bg');
    expect(root).not.toBeNull();
    expect(root).toHaveAttribute('aria-hidden', 'true');
  });

  it('exposes a cursor and screen for the stream', () => {
    const { container } = render(
      <TerminalBackground tps={100} generators={generators} />,
    );
    expect(container.querySelector('.terminal-bg__screen')).not.toBeNull();
    expect(container.querySelector('.terminal-bg__cursor')).not.toBeNull();
  });
});
