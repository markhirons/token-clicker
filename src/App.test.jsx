import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import App from './App.jsx';

// jsdom has no WebGL; stub the renderer so the 3D visualization mounts silently.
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

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the game title', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /ai token clicker/i }),
    ).toBeInTheDocument();
  });

  it('increases the balance when the click target is pressed', async () => {
    render(<App />);
    const balance = screen.getByText(/tokens$/);
    expect(within(balance).getByText('0')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: /generate a token/i }),
    );
    expect(within(balance).getByText('1')).toBeInTheDocument();
  });

  it('resets progress back to zero', async () => {
    render(<App />);
    const clickTarget = screen.getByRole('button', {
      name: /generate a token/i,
    });
    await userEvent.click(clickTarget);
    await userEvent.click(clickTarget);

    const balance = screen.getByText(/tokens$/);
    expect(within(balance).getByText('2')).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: /reset progress/i }),
    );
    expect(within(balance).getByText('0')).toBeInTheDocument();
  });

  it('renders the reset button above the generator list', () => {
    render(<App />);

    const shop = screen.getByLabelText(/generators/i);
    const resetButton = within(shop).getByRole('button', {
      name: /reset progress/i,
    });
    const generatorList = within(shop).getByRole('list');

    expect(
      resetButton.compareDocumentPosition(generatorList) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('unlocks an achievement on the first click and shows it in the panel', async () => {
    render(<App />);
    await userEvent.click(
      screen.getByRole('button', { name: /generate a token/i }),
    );

    // A toast announces the unlock.
    expect(await screen.findByText(/achievement unlocked/i)).toBeInTheDocument();
    expect(screen.getByText('Hello, World')).toBeInTheDocument();

    // The panel reflects the unlocked count.
    await userEvent.click(
      screen.getByRole('button', { name: /achievements \(1 of/i }),
    );
    expect(screen.getByText(/achievements \(1\//i)).toBeInTheDocument();
  });
});
