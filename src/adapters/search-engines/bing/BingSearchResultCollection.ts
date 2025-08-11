import {
  Navigable,
  NavigableCollection,
  NavigableType,
  CollectionType,
} from '../../../core/navigation/types/navigable';
import { AdapterConfig } from '../../base/site-adapter';
import { BING_SELECTORS } from './selectors';

/**
 * Bing search result element implementation
 */
class BingSearchResult implements Navigable {
  id: string;
  element: HTMLElement;
  type: NavigableType = 'search_result';
  metadata: Record<string, any>;
  private config: AdapterConfig;

  constructor(element: HTMLElement, index: number, config: AdapterConfig) {
    this.element = element;
    this.id = `bing-result-${index}`;
    this.config = config;
    this.metadata = {
      index,
      url: this.extractUrl(),
      title: this.extractTitle(),
    };
  }

  focus(): void {
    const link = this.element.querySelector<HTMLAnchorElement>(BING_SELECTORS.searchResultLink);
    if (link) {
      link.focus();
    }
    this.element.scrollIntoView(this.config.scrollOptions);
  }

  select(): void {
    const link = this.element.querySelector<HTMLAnchorElement>(BING_SELECTORS.searchResultLink);
    if (link) {
      link.click();
    }
  }

  highlight(active: boolean): void {
    const backgroundColor = 'rgba(72, 219, 175, 0.3)';
    if (active) {
      this.element.classList.add(this.config.highlightClass!);
      this.element.style.position = 'relative';
      this.element.style.borderRadius = '4px';

      // Create actual overlay element with left border indicator
      const existingOverlay = this.element.querySelector('.bing-overlay') as HTMLElement;
      if (!existingOverlay) {
        const overlay = document.createElement('div');
        overlay.className = 'bing-overlay';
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
    } else {
      this.element.classList.remove(this.config.highlightClass!);
      this.element.style.position = '';
      this.element.style.borderRadius = '';

      // Remove overlay element
      const overlay = this.element.querySelector('.bing-overlay');
      if (overlay) {
        overlay.remove();
      }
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
    const link = this.element.querySelector<HTMLAnchorElement>(BING_SELECTORS.searchResultLink);
    return link?.href || '';
  }

  private extractTitle(): string {
    const link = this.element.querySelector<HTMLAnchorElement>(BING_SELECTORS.searchResultLink);
    return link?.textContent || '';
  }
}

/**
 * Bing search results collection
 */
export class BingSearchResultCollection implements NavigableCollection {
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
    // Get regular search results
    const results = this.extractRegularResults();

    // Get video results if any
    const videoResults = this.extractVideoResults();

    // Combine and maintain order
    this.items = [...results, ...videoResults];
  }

  private extractRegularResults(): Navigable[] {
    const elements = document.querySelectorAll<HTMLElement>(BING_SELECTORS.searchResults);
    return Array.from(elements).map(
      (element, index) => new BingSearchResult(element, index, this.config)
    );
  }

  private extractVideoResults(): Navigable[] {
    const videoContainer = document.querySelector<HTMLElement>(BING_SELECTORS.videoResults);
    if (!videoContainer) return [];

    // For now, we'll treat the video section as a single navigable item
    // In the future, we could expand this to navigate individual videos
    return videoContainer ? [new BingSearchResult(videoContainer, -1, this.config)] : [];
  }
}
