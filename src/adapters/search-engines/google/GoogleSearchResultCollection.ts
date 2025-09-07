import {
  Navigable,
  NavigableCollection,
  NavigableType,
  CollectionType,
} from '../../../core/navigation/types/navigable';
import { AdapterConfig } from '../../base/site-adapter';
import { GOOGLE_SELECTORS } from './selectors';

/**
 * Google検索結果要素の実装
 */
class GoogleSearchResult implements Navigable {
  id: string;
  element: HTMLElement;
  type: NavigableType = 'search_result';
  metadata: Record<string, any>;
  private config: AdapterConfig;

  constructor(element: HTMLElement, index: number, config: AdapterConfig) {
    this.element = element;
    this.id = `search-result-${index}`;
    this.config = config;
    this.metadata = {
      index,
      url: this.extractUrl(),
      title: this.extractTitle(),
    };
  }

  focus(): void {
    const link = this.element.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.searchResultLink);
    if (link) {
      link.focus();
    }
    this.element.scrollIntoView(this.config.scrollOptions);
  }

  select(): void {
    const link = this.element.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.searchResultLink);
    if (link) {
      link.click();
    }
  }

  highlight(active: boolean): void {
    const backgroundColor = 'rgb(72, 219, 175, 0.3)';
    if (active) {
      this.element.classList.add(this.config.highlightClass!);
      this.element.style.position = 'relative';
      this.element.style.borderRadius = '4px';

      // Create actual overlay element with left border indicator
      const gssOverlay = this.element.querySelector('.gss-overlay') as HTMLElement;
      if (!gssOverlay) {
        const overlay = document.createElement('div');
        overlay.className = 'gss-overlay';
        overlay.style.cssText = `
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: ${backgroundColor};
          margin-left: -20px;
          border-left: 6px solid #48dbaf;
          pointer-events: none;
          z-index: 1;
          border-radius: 4px;
        `;
        this.element.appendChild(overlay);
      }
      return;
    }
    this.element.classList.remove(this.config.highlightClass!);
    this.element.style.position = '';
    this.element.style.borderRadius = '';
    this.element.style.backgroundColor = '';

    // Remove overlay element
    const overlay = this.element.querySelector('.gss-overlay');
    if (overlay) {
      overlay.remove();
    }
  }

  isVisible(): boolean {
    const rect = this.element.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= window.innerHeight;
  }

  getBoundingBox(): DOMRect {
    return this.element.getBoundingClientRect();
  }

  private extractUrl(): string {
    const link = this.element.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.searchResultLink);
    return link?.href || '';
  }

  private extractTitle(): string {
    const link = this.element.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.searchResultLink);
    return link?.textContent || '';
  }
}

/**
 * Google検索結果のコレクション
 */
export class GoogleSearchResultCollection implements NavigableCollection {
  items: Navigable[] = [];
  type: CollectionType = 'search_results';
  private config: AdapterConfig;

  constructor(config: AdapterConfig) {
    this.config = config;
    this.refresh();
  }

  getItem(index: number): Navigable | undefined {
    return this.items[index];
  }

  findById(id: string): Navigable | undefined {
    return this.items.find((item) => item.id === id);
  }

  filter(predicate: (item: Navigable) => boolean): Navigable[] {
    return this.items.filter(predicate);
  }

  refresh(): void {
    // 通常の検索結果を取得
    const results = this.extractRegularResults();

    // 株価情報を取得
    const stockResults = this.extractStockResults();

    // 結合して順番を保持
    // NOTE: カルーセル類を先頭に置くと、初期フォーカス時や `j` ナビゲーション時に
    // 「Short videos」へスクロールしてしまうケースがあるため、オーガニック結果を優先。
    this.items = [...results, ...stockResults];
  }

  private extractRegularResults(): Navigable[] {
    const elements = document.querySelectorAll<HTMLElement>(GOOGLE_SELECTORS.searchResults);
    const altElements =
      elements.length === 0
        ? document.querySelectorAll<HTMLElement>(GOOGLE_SELECTORS.searchResultsAlternative)
        : [];

    const allElements = [...Array.from(elements), ...Array.from(altElements)];

    return allElements.map((element, index) => new GoogleSearchResult(element, index, this.config));
  }

  private extractStockResults(): Navigable[] {
    const stockCarousel = document.querySelector<HTMLElement>(GOOGLE_SELECTORS.stockTicker);
    if (!stockCarousel) return [];

    const stockItems = stockCarousel.querySelectorAll<HTMLElement>(
      GOOGLE_SELECTORS.stockTickerItem
    );

    return Array.from(stockItems).map(
      (element, index) => new GoogleSearchResult(element, -1000 + index, this.config) // 負のインデックスで優先順位を上げる
    );
  }
}
