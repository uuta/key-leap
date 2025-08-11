import { SiteAdapter, AdapterConfig } from '../../base/site-adapter';
import { NavigableCollection } from '../../../core/navigation/types/navigable';
import { BingSearchResultCollection } from './BingSearchResultCollection';
import { BingPaginationCollection } from './BingPaginationCollection';
import { BING_SELECTORS } from './selectors';

/**
 * Bing search result page adapter
 */
export class BingSearchAdapter implements SiteAdapter {
  name = 'BingSearch';
  private observer: MutationObserver | null = null;
  private config: AdapterConfig;

  constructor(config: AdapterConfig = {}) {
    this.config = {
      highlightClass: 'nav-highlighted',
      scrollOptions: { behavior: 'smooth', block: 'center' },
      debounceMs: 300,
      ...config,
    };
  }

  canHandle(url: string, document: Document): boolean {
    // Check if it's a Bing search page
    const isBingDomain = /^https?:\/\/(www\.)?bing\.com\/search/.test(url);
    const hasSearchResults = document.querySelector(BING_SELECTORS.searchResults) !== null;

    return isBingDomain && hasSearchResults;
  }

  async initialize(): Promise<void> {
    // Initialization process if needed
    console.log('BingSearchAdapter initialized');
  }

  async waitForResults(): Promise<void> {
    const maxWaitTime = 5000;
    const checkInterval = 100;
    const startTime = Date.now();

    return new Promise((resolve) => {
      const checkForResults = () => {
        // Bing検索結果が存在するかチェック
        const searchResults = document.querySelectorAll('.b_algo');
        
        // Bingは複数の結果が揃うまで待つ
        if (searchResults.length >= 3) {
          console.log(`Bing search results found (${searchResults.length} results)`);
          // Bingの場合は追加で少し待つ（レンダリング完了のため）
          setTimeout(() => resolve(), 300);
          return;
        }

        // タイムアウトチェック
        if (Date.now() - startTime > maxWaitTime) {
          console.log('Timeout waiting for Bing search results');
          resolve();
          return;
        }

        // 再チェック
        setTimeout(checkForResults, checkInterval);
      };

      checkForResults();
    });
  }

  extractSearchResults(): NavigableCollection | null {
    return new BingSearchResultCollection(this.config);
  }

  extractPaginationControls(): NavigableCollection | null {
    return new BingPaginationCollection(this.config);
  }

  observeChanges(callback: () => void): void {
    if (this.observer) {
      this.stopObserving();
    }

    let timeoutId: number | null = null;
    const debouncedCallback = () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(callback, this.config.debounceMs);
    };

    this.observer = new MutationObserver(debouncedCallback);

    // Monitor search results container
    const container = document.querySelector(BING_SELECTORS.mainResults) || document.body;
    this.observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
  }

  stopObserving(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }

  destroy(): void {
    this.stopObserving();
  }
}
