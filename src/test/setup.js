import '@testing-library/jest-dom';

// jsdom does not implement matchMedia; stub it so components that query media
// features (e.g. prefers-reduced-motion) can render in tests.
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  });
}
