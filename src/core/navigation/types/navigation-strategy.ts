import { Navigable } from './navigable';

/**
 * ナビゲーション戦略のインターフェース
 */
export type NavigationStrategy = {
  name: string;

  /**
   * 次の要素へ移動
   */
  next(current: Navigable | undefined, collection: Navigable[]): Navigable | undefined;

  /**
   * 前の要素へ移動
   */
  previous(current: Navigable | undefined, collection: Navigable[]): Navigable | undefined;

  /**
   * 最初の要素へ移動
   */
  first(collection: Navigable[]): Navigable | undefined;

  /**
   * 最後の要素へ移動
   */
  last(collection: Navigable[]): Navigable | undefined;

  /**
   * 特定の位置へ移動
   */
  goTo(index: number, collection: Navigable[]): Navigable | undefined;

  /**
   * 空間的な移動（オプション）
   */
  moveUp?(current: Navigable, collection: Navigable[]): Navigable | undefined;
  moveDown?(current: Navigable, collection: Navigable[]): Navigable | undefined;
  moveLeft?(current: Navigable, collection: Navigable[]): Navigable | undefined;
  moveRight?(current: Navigable, collection: Navigable[]): Navigable | undefined;
};

export type NavigationContext = {
  currentItem: Navigable | undefined;
  currentIndex: number;
  totalItems: number;
  strategy: NavigationStrategy;
};
