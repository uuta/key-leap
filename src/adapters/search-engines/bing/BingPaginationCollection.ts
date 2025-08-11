import {
  Navigable,
  NavigableCollection,
  NavigableType,
  CollectionType,
} from '../../../core/navigation/types/navigable';
import { AdapterConfig } from '../../base/site-adapter';
import { BING_SELECTORS } from './selectors';

/**
 * Bing pagination element implementation
 */
class BingPaginationItem implements Navigable {
  id: string;
  element: HTMLElement;
  type: NavigableType = 'pagination';
  metadata: Record<string, any>;
  private config: AdapterConfig;

  constructor(element: HTMLElement, id: string, config: AdapterConfig) {
    this.element = element;
    this.id = id;
    this.config = config;
    this.metadata = {
      label: element.textContent || '',
      isNext: element.classList.contains('sb_pagN'),
      isPrev: element.classList.contains('sb_pagP'),
    };
  }

  focus(): void {
    this.element.focus();
    this.element.scrollIntoView(this.config.scrollOptions);
  }

  select(): void {
    this.element.click();
  }

  highlight(active: boolean): void {
    if (active) {
      this.element.classList.add(this.config.highlightClass!);
      this.element.style.position = 'relative';

      // Create actual overlay element with left border indicator
      let overlay = this.element.querySelector('.bing-overlay') as HTMLElement;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'bing-overlay';
        overlay.style.cssText = `
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(67, 211, 144, 0.3);
          border-left: 4px solid #43d390;
          pointer-events: none;
          z-index: 1;
        `;
        this.element.appendChild(overlay);
      }
      return;
    }
    this.element.classList.remove(this.config.highlightClass!);
    this.element.style.position = '';

    // Remove overlay element
    const overlay = this.element.querySelector('.bing-overlay');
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
}

/**
 * Bing pagination collection
 */
export class BingPaginationCollection implements NavigableCollection {
  items: Navigable[] = [];
  type: CollectionType = 'pagination_controls';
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
    this.items = [];

    // Previous button
    const prevButton = document.querySelector<HTMLAnchorElement>(BING_SELECTORS.prevPageLink);
    if (prevButton) {
      this.items.push(new BingPaginationItem(prevButton, 'bing-pagination-prev', this.config));
    }

    // Page number links
    const pageLinks = document.querySelectorAll<HTMLAnchorElement>(BING_SELECTORS.paginationLinks);
    pageLinks.forEach((link, index) => {
      // Skip if it's the prev/next button (already handled)
      if (!link.classList.contains('sb_pagP') && !link.classList.contains('sb_pagN')) {
        this.items.push(new BingPaginationItem(link, `bing-pagination-${index}`, this.config));
      }
    });

    // Next button
    const nextButton = document.querySelector<HTMLAnchorElement>(BING_SELECTORS.nextPageLink);
    if (nextButton) {
      this.items.push(new BingPaginationItem(nextButton, 'bing-pagination-next', this.config));
    }
  }
}
