import {
  Navigable,
  NavigableCollection,
  NavigableType,
  CollectionType,
} from '../../../core/navigation/types/navigable';
import { AdapterConfig } from '../../base/site-adapter';
import { GOOGLE_SELECTORS } from './selectors';

/**
 * Googleページネーション要素の実装
 */
class GooglePaginationItem implements Navigable {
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
      isNext: element.id === 'pnnext',
      isPrev: element.id === 'pnprev',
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
      this.element.style.backgroundColor = 'rgba(67, 211, 144, 0.3)';

      // Create actual overlay element with left border indicator
      let overlay = this.element.querySelector('.gss-overlay') as HTMLElement;
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'gss-overlay';
        overlay.style.cssText = `
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(67, 211, 144, 0.1);
          border-left: 4px solid #43d390;
          pointer-events: none;
          z-index: -1;
        `;
        this.element.appendChild(overlay);
      }
      return;
    }
    this.element.classList.remove(this.config.highlightClass!);
    this.element.style.position = '';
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
}

/**
 * Googleページネーションのコレクション
 */
export class GooglePaginationCollection implements NavigableCollection {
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

    // 前へボタン
    const prevButton = document.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.prevPageLink);
    if (prevButton) {
      this.items.push(new GooglePaginationItem(prevButton, 'pagination-prev', this.config));
    }

    // ページ番号リンク
    const pageLinks = document.querySelectorAll<HTMLAnchorElement>(
      GOOGLE_SELECTORS.paginationLinks
    );
    pageLinks.forEach((link, index) => {
      this.items.push(new GooglePaginationItem(link, `pagination-${index}`, this.config));
    });

    // 次へボタン
    const nextButton = document.querySelector<HTMLAnchorElement>(GOOGLE_SELECTORS.nextPageLink);
    if (nextButton) {
      this.items.push(new GooglePaginationItem(nextButton, 'pagination-next', this.config));
    }
  }
}
