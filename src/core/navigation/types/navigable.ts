/**
 * ナビゲート可能な要素のインターフェース
 */
export type Navigable = {
  id: string;
  element: HTMLElement;
  type: NavigableType;
  metadata?: Record<string, any>;

  // Actions
  focus(): void;
  select(): void;
  highlight(active: boolean): void;
  isVisible(): boolean;
  getBoundingBox(): DOMRect;
};

export type NavigableType = 'search_result' | 'pagination' | 'link' | 'button' | 'menu_item' | 'card' | 'list_item';

export type NavigableCollection = {
  items: Navigable[];
  type: CollectionType;

  getItem(index: number): Navigable | undefined;
  findById(id: string): Navigable | undefined;
  filter(predicate: (item: Navigable) => boolean): Navigable[];
  refresh(): void;
};

export type CollectionType = 'search_results' | 'pagination_controls' | 'menu' | 'list' | 'grid';
