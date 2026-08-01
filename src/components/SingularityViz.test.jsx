import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SingularityViz from './SingularityViz.jsx';
import { PHASES } from '../data/singularity.js';

// jsdom has no WebGL context, so stub the renderer. The rest of three (scene,
// geometry, colour maths) runs for real to exercise the component's setup.
vi.mock('three', async () => {
  const actual = await vi.importActual('three');
  class MockWebGLRenderer {
    constructor() {
      this.domElement = document.createElement('canvas');
    }
    setClearColor() {}
    setPixelRatio() {}
    setSize() {}
    render() {}
    dispose() {}
  }
  return { ...actual, WebGLRenderer: MockWebGLRenderer };
});

describe('SingularityViz', () => {
  it('renders the first phase with no production and mounts a canvas', () => {
    const { container } = render(<SingularityViz tps={0} />);
    expect(
      screen.getByLabelText(`AI singularity: ${PHASES[0].label}`),
    ).toBeInTheDocument();
    expect(screen.getByText(PHASES[0].label)).toBeInTheDocument();
    expect(container.querySelector('.singularity__canvas canvas')).not.toBeNull();
  });

  it('advances to the singularity at high production', () => {
    render(<SingularityViz tps={1e9} />);
    const last = PHASES[PHASES.length - 1];
    expect(
      screen.getByLabelText(`AI singularity: ${last.label}`),
    ).toBeInTheDocument();
  });

  it('tears down cleanly on unmount', () => {
    const { unmount } = render(<SingularityViz tps={100} />);
    expect(() => unmount()).not.toThrow();
  });
});
