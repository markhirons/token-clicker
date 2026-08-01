import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ProgressionMascot from './ProgressionMascot.jsx';
import { MASCOT_FRAMES } from '../data/mascot.js';

describe('ProgressionMascot', () => {
  it('shows the first-stage mascot with no production', () => {
    render(<ProgressionMascot tps={0} />);
    expect(
      screen.getByLabelText(`AI evolution: ${MASCOT_FRAMES[0].label}`),
    ).toBeInTheDocument();
    expect(screen.getByText(MASCOT_FRAMES[0].label)).toBeInTheDocument();
  });

  it('advances to the final-stage mascot at high production', () => {
    render(<ProgressionMascot tps={1e9} />);
    const last = MASCOT_FRAMES[MASCOT_FRAMES.length - 1];
    expect(
      screen.getByLabelText(`AI evolution: ${last.label}`),
    ).toBeInTheDocument();
  });

  it('renders different frames for low vs high production', () => {
    const { unmount } = render(<ProgressionMascot tps={0} />);
    const first = MASCOT_FRAMES[0].label;
    expect(screen.getByText(first)).toBeInTheDocument();
    unmount();

    render(<ProgressionMascot tps={1e9} />);
    expect(screen.queryByText(first)).not.toBeInTheDocument();
  });
});
