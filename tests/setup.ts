// Vitest setup file
import '@testing-library/dom';

// Mock Chrome APIs
global.chrome = {
  runtime: {
    sendMessage: vi.fn(),
    onMessage: {
      addListener: vi.fn(),
    },
  },
} as any;

// Setup DOM environment
beforeEach(() => {
  document.body.innerHTML = '';
});