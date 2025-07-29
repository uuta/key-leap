import { describe, it, expect, beforeEach } from 'vitest';
import { 
  findElementBySelectors, 
  findElementsBySelectors,
  isElementInViewport,
  isInputElement 
} from '@/utils/selectors.js';

describe('Selectors Utility', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  describe('findElementBySelectors', () => {
    it('should find element with first matching selector', () => {
      document.body.innerHTML = `
        <div class="test-class">Found</div>
        <div id="test-id">Not found</div>
      `;

      const element = findElementBySelectors(['.test-class', '#test-id']);
      expect(element?.textContent).toBe('Found');
    });

    it('should return null when no selectors match', () => {
      document.body.innerHTML = '<div>No match</div>';
      
      const element = findElementBySelectors(['.nonexistent', '#also-nonexistent']);
      expect(element).toBeNull();
    });

    it('should handle invalid selectors gracefully', () => {
      document.body.innerHTML = '<div class="valid">Found</div>';
      
      const element = findElementBySelectors(['[invalid', '.valid']);
      expect(element?.textContent).toBe('Found');
    });
  });

  describe('findElementsBySelectors', () => {
    it('should find all elements with first matching selector', () => {
      document.body.innerHTML = `
        <div class="test">Item 1</div>
        <div class="test">Item 2</div>
        <div class="other">Item 3</div>
      `;

      const elements = findElementsBySelectors(['.test', '.other']);
      expect(elements).toHaveLength(2);
      expect(elements[0]?.textContent).toBe('Item 1');
      expect(elements[1]?.textContent).toBe('Item 2');
    });

    it('should return empty array when no selectors match', () => {
      document.body.innerHTML = '<div>No match</div>';
      
      const elements = findElementsBySelectors(['.nonexistent']);
      expect(elements).toHaveLength(0);
    });
  });

  describe('isInputElement', () => {
    it('should return true for input elements', () => {
      const input = document.createElement('input');
      const textarea = document.createElement('textarea');
      const select = document.createElement('select');
      
      expect(isInputElement(input)).toBe(true);
      expect(isInputElement(textarea)).toBe(true);
      expect(isInputElement(select)).toBe(true);
    });

    it('should return true for contenteditable elements', () => {
      const div = document.createElement('div');
      div.setAttribute('contenteditable', 'true');
      
      expect(isInputElement(div)).toBe(true);
    });

    it('should return false for regular elements', () => {
      const div = document.createElement('div');
      const span = document.createElement('span');
      
      expect(isInputElement(div)).toBe(false);
      expect(isInputElement(span)).toBe(false);
    });
  });
});