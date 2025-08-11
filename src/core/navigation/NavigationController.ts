import { Navigable, NavigableCollection } from './types/navigable';
import { NavigationStrategy, NavigationContext } from './types/navigation-strategy';
import { SequentialStrategy } from './strategies/SequentialStrategy';

export type NavigationState = {
  enabled: boolean;
  currentItem: Navigable | undefined;
  currentIndex: number;
  totalItems: number;
};

/**
 * 汎用ナビゲーションコントローラー
 * プラットフォーム非依存のナビゲーションロジック
 */
export class NavigationController {
  private collection: NavigableCollection | undefined = undefined;
  private strategy: NavigationStrategy;
  private state: NavigationState = {
    enabled: true,
    currentItem: undefined,
    currentIndex: -1,
    totalItems: 0,
  };

  private listeners: Map<string, Set<Function>> = new Map();

  constructor(strategy: NavigationStrategy = new SequentialStrategy()) {
    this.strategy = strategy;
  }

  /**
   * ナビゲーション対象のコレクションを設定
   */
  setCollection(collection: NavigableCollection): void {
    this.collection = collection;
    this.state.totalItems = collection.items.length;
    this.state.currentIndex = -1;
    this.state.currentItem = undefined;
    this.emit('collectionChanged', collection);
  }

  /**
   * ナビゲーション戦略を変更
   */
  setStrategy(strategy: NavigationStrategy): void {
    this.strategy = strategy;
    this.emit('strategyChanged', strategy);
  }

  /**
   * 次の要素へ移動
   */
  next(): Navigable | undefined {
    if (!this.state.enabled || !this.collection) return undefined;

    const nextItem = this.strategy.next(this.state.currentItem, this.collection.items);

    if (nextItem) {
      this.moveTo(nextItem);
    }

    return nextItem;
  }

  /**
   * 前の要素へ移動
   */
  previous(): Navigable | undefined {
    if (!this.state.enabled || !this.collection) return undefined;

    const prevItem = this.strategy.previous(this.state.currentItem, this.collection.items);

    if (prevItem) {
      this.moveTo(prevItem);
    }

    return prevItem;
  }

  /**
   * 最初の要素へ移動
   */
  first(): Navigable | undefined {
    if (!this.state.enabled || !this.collection) return undefined;

    const firstItem = this.strategy.first(this.collection.items);

    if (firstItem) {
      this.moveTo(firstItem);
    }

    return firstItem;
  }

  /**
   * 最後の要素へ移動
   */
  last(): Navigable | undefined {
    if (!this.state.enabled || !this.collection) return undefined;

    const lastItem = this.strategy.last(this.collection.items);

    if (lastItem) {
      this.moveTo(lastItem);
    }

    return lastItem;
  }

  /**
   * 指定インデックスへ移動
   */
  goTo(index: number): Navigable | undefined {
    if (!this.state.enabled || !this.collection) return undefined;

    const item = this.strategy.goTo(index, this.collection.items);

    if (item) {
      this.moveTo(item);
    }

    return item;
  }

  /**
   * 現在の要素を選択（エンター）
   */
  select(): void {
    if (!this.state.enabled || !this.state.currentItem) return;

    this.state.currentItem.select();
    this.emit('itemSelected', this.state.currentItem);
  }

  /**
   * ナビゲーションを有効化
   */
  enable(): void {
    this.state.enabled = true;
    this.emit('enabled');
  }

  /**
   * ナビゲーションを無効化
   */
  disable(): void {
    this.state.enabled = false;
    this.clearHighlight();
    this.emit('disabled');
  }

  /**
   * 現在の状態を取得
   */
  getState(): NavigationState {
    return { ...this.state };
  }

  /**
   * 現在の要素を取得
   */
  getCurrentItem(): Navigable | undefined {
    return this.state.currentItem;
  }

  /**
   * コレクションをリフレッシュ
   */
  refresh(): void {
    if (!this.collection) return;

    this.collection.refresh();
    this.state.totalItems = this.collection.items.length;

    // 現在の要素がまだ存在するか確認
    if (this.state.currentItem) {
      const stillExists = this.collection.findById(this.state.currentItem.id);
      if (!stillExists) {
        this.state.currentItem = undefined;
        this.state.currentIndex = -1;
      }
    }

    this.emit('refreshed');
  }

  /**
   * イベントリスナーを登録
   */
  on(event: string, listener: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(listener);
  }

  /**
   * イベントリスナーを解除
   */
  off(event: string, listener: Function): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.delete(listener);
    }
  }

  /**
   * クリーンアップ
   */
  destroy(): void {
    this.clearHighlight();
    this.listeners.clear();
    this.collection = undefined;
  }

  private moveTo(item: Navigable): void {
    // 前の要素のハイライトを解除
    if (this.state.currentItem) {
      this.state.currentItem.highlight(false);
    }

    // 新しい要素を設定
    this.state.currentItem = item;
    this.state.currentIndex = this.collection!.items.findIndex((i) => i.id === item.id);

    // 新しい要素をハイライト
    item.highlight(true);
    item.focus();

    this.emit('moved', item);
  }

  private clearHighlight(): void {
    if (this.state.currentItem) {
      this.state.currentItem.highlight(false);
      this.state.currentItem = undefined;
      this.state.currentIndex = -1;
    }
  }

  private emit(event: string, data?: any): void {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach((listener) => listener(data));
    }
  }
}
