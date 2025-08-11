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
    if (active) {
      this.element.classList.add(this.config.highlightClass!);
      this.element.style.outline = '2px solid #4285f4';
      this.element.style.outlineOffset = '2px';
      this.element.style.borderRadius = '8px';
    } else {
      this.element.classList.remove(this.config.highlightClass!);
      this.element.style.outline = '';
      this.element.style.outlineOffset = '';
      this.element.style.borderRadius = '';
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
    this.items = [...stockResults, ...results];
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
