import { GOOGLE_SELECTORS } from '@/types/selectors.js';
import type { SelectorType } from '@/types/selectors.js';

/**
 * 複数のセレクタ候補から最初にマッチする要素を検索
 */
export function findElementBySelectors(
  selectors: string[],
  context: Document | Element = document
): HTMLElement | null {
  for (const selector of selectors) {
    try {
      const element = context.querySelector(selector) as HTMLElement | null;
      if (element) {
        return element;
      }
    } catch (error) {
      console.warn(`Invalid selector: ${selector}`, error);
    }
  }
  return null;
}

/**
 * 複数のセレクタ候補から全てのマッチする要素を検索
 */
export function findElementsBySelectors(
  selectors: string[],
  context: Document | Element = document
): HTMLElement[] {
  for (const selector of selectors) {
    try {
      const elements = Array.from(context.querySelectorAll(selector)) as HTMLElement[];
      if (elements.length > 0) {
        return elements;
      }
    } catch (error) {
      console.warn(`Invalid selector: ${selector}`, error);
    }
  }
  return [];
}

/**
 * Google検索ページの特定要素タイプを検索
 */
export function findGoogleElement(type: SelectorType): HTMLElement | null {
  const selectors = GOOGLE_SELECTORS[type];
  if (Array.isArray(selectors)) {
    return findElementBySelectors(selectors);
  }
  return findElementBySelectors([selectors]);
}

/**
 * Google検索ページの特定要素タイプを全て検索
 */
export function findGoogleElements(type: SelectorType): HTMLElement[] {
  const selectors = GOOGLE_SELECTORS[type];
  if (Array.isArray(selectors)) {
    return findElementsBySelectors(selectors);
  }
  return findElementsBySelectors([selectors]);
}

/**
 * 要素が現在のビューポート内に表示されているかチェック
 */
export function isElementInViewport(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect();
  return (
    rect.top >= 0 &&
    rect.left >= 0 &&
    rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
    rect.right <= (window.innerWidth || document.documentElement.clientWidth)
  );
}

/**
 * 要素をビューポートの中央にスクロール
 */
export function scrollElementIntoView(element: HTMLElement): void {
  element.scrollIntoView({
    behavior: 'smooth',
    block: 'center',
    inline: 'nearest',
  });
}

/**
 * 要素がフォーカス可能な入力要素かチェック
 */
export function isInputElement(element: Element): boolean {
  const tagName = element.tagName.toLowerCase();
  const inputTags = ['input', 'textarea', 'select'];
  
  if (inputTags.includes(tagName)) {
    return true;
  }
  
  // contenteditable要素もチェック
  return element.getAttribute('contenteditable') === 'true';
}