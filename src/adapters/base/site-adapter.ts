import { NavigableCollection } from '../../core/navigation/types/navigable';

/**
 * サイトアダプターのインターフェース
 * 各サイト固有の実装を抽象化
 */
export type SiteAdapter = {
  name: string;

  /**
   * このアダプターが対応可能かチェック
   */
  canHandle(url: string, document: Document): boolean;

  /**
   * サイトを初期化
   */
  initialize(): Promise<void>;

  /**
   * 検索結果が利用可能になるまで待つ
   */
  waitForResults(): Promise<void>;

  /**
   * 検索結果を取得
   */
  extractSearchResults(): NavigableCollection | null;

  /**
   * ページネーションコントロールを取得
   */
  extractPaginationControls(): NavigableCollection | null;

  /**
   * DOM変更を監視
   */
  observeChanges(callback: () => void): void;

  /**
   * 監視を停止
   */
  stopObserving(): void;

  /**
   * クリーンアップ
   */
  destroy(): void;
};

export type AdapterConfig = {
  highlightClass?: string;
  scrollOptions?: ScrollIntoViewOptions;
  debounceMs?: number;
};
