import { SiteAdapter, AdapterConfig } from '../../base/site-adapter';
import { NavigableCollection } from '../../../core/navigation/types/navigable';
import { GoogleSearchResultCollection } from './GoogleSearchResultCollection';
import { GooglePaginationCollection } from './GooglePaginationCollection';
import { GOOGLE_SELECTORS } from './selectors';

/**
 * Google検索結果ページ用アダプター
 */
export class GoogleSearchAdapter implements SiteAdapter {
  name = 'GoogleSearch';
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
    // Google検索結果ページかチェック
    const isGoogleDomain = /^https?:\/\/(www\.)?google\.[a-z.]+\/search/.test(url);
    const hasSearchResults = document.querySelector(GOOGLE_SELECTORS.searchResults) !== null;

    return isGoogleDomain && hasSearchResults;
  }

  async initialize(): Promise<void> {
    // 必要に応じて初期化処理
    console.log('GoogleSearchAdapter initialized');
  }

  extractSearchResults(): NavigableCollection | null {
    return new GoogleSearchResultCollection(this.config);
  }

  extractPaginationControls(): NavigableCollection | null {
    return new GooglePaginationCollection(this.config);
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

    // 検索結果コンテナを監視
    const container = document.querySelector('#search') || document.body;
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
