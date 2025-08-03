import {
  extractSearchResults,
  getSearchResultByIndex,
  getSearchResultLink,
} from '@/utils/searchResults.js';
import { scrollElementIntoView } from '@/utils/selectors.js';
import type { SearchResult, ExtensionState, NavigationDirection } from '@/types/index.js';

/**
 * 検索結果間のナビゲーションを制御するクラス
 */
export class NavigationController {
  private state: ExtensionState = {
    currentIndex: -1,
    totalResults: 0,
    isHelpVisible: false,
    isEnabled: true,
  };

  private searchResults: SearchResult[] = [];
  private highlighter: ResultHighlighter | null = null;

  constructor(highlighter: ResultHighlighter) {
    this.highlighter = highlighter;
  }

  /**
   * 検索結果を再取得してナビゲーションを初期化
   */
  refreshSearchResults(): void {
    this.searchResults = extractSearchResults();
    this.state.totalResults = this.searchResults.length;

    // 現在のインデックスが範囲外になった場合は調整
    if (this.state.currentIndex >= this.state.totalResults) {
      this.state.currentIndex = this.state.totalResults - 1;
    }

    console.debug(`Refreshed search results: ${this.state.totalResults} found`);
  }

  /**
   * 次の検索結果に移動
   */
  moveToNext(): void {
    if (!this.state.isEnabled || this.state.totalResults === 0) {
      return;
    }

    const nextIndex = this.state.currentIndex + 1;

    // 循環ナビゲーション：最後の要素から最初の要素へ
    if (nextIndex >= this.state.totalResults) {
      this.moveTo(0);
      return;
    }
    this.moveTo(nextIndex);
  }

  /**
   * 前の検索結果に移動
   */
  moveToPrevious(): void {
    if (!this.state.isEnabled || this.state.totalResults === 0) {
      return;
    }

    const prevIndex = this.state.currentIndex - 1;

    // 循環ナビゲーション：最初の要素から最後の要素へ
    if (prevIndex < 0) {
      this.moveTo(this.state.totalResults - 1);
      return;
    }
    this.moveTo(prevIndex);
  }

  /**
   * 指定されたインデックスの検索結果に移動
   */
  moveTo(index: number): void {
    if (!this.state.isEnabled) {
      return;
    }

    if (index < 0 || index >= this.state.totalResults) {
      console.warn(`Invalid navigation index: ${index}`);
      return;
    }

    const result = getSearchResultByIndex(this.searchResults, index);
    if (!result) {
      console.warn(`Search result not found at index: ${index}`);
      return;
    }

    // 以前のハイライトをクリア
    this.clearHighlight();

    // 新しい位置を設定
    this.state.currentIndex = index;

    // 新しい要素をハイライト
    this.highlightCurrent();

    // 要素をビューポートに表示
    this.scrollToCurrentResult();

    console.debug(`Moved to search result ${index + 1}/${this.state.totalResults}`);
  }

  /**
   * 現在選択されている検索結果のリンクを開く
   */
  selectCurrent(): void {
    if (!this.state.isEnabled || this.state.currentIndex < 0) {
      return;
    }

    const currentResult = this.getCurrentResult();
    if (!currentResult) {
      console.warn('No current result to select');
      return;
    }

    const link = getSearchResultLink(currentResult);
    if (!link) {
      console.warn('No link found in current result');
      return;
    }

    // リンクをクリック
    link.click();
    console.debug(`Selected result: ${currentResult.title}`);
  }

  /**
   * 現在選択されている検索結果を取得
   */
  getCurrentResult(): SearchResult | null {
    if (this.state.currentIndex < 0) {
      return null;
    }
    return getSearchResultByIndex(this.searchResults, this.state.currentIndex);
  }

  /**
   * 現在の状態を取得
   */
  getState(): ExtensionState {
    return { ...this.state };
  }

  /**
   * ナビゲーションを有効化
   */
  enable(): void {
    this.state.isEnabled = true;
  }

  /**
   * ナビゲーションを無効化
   */
  disable(): void {
    this.state.isEnabled = false;
    this.clearHighlight();
  }

  /**
   * 最初の検索結果に移動（ページ遷移後など）
   */
  moveToFirst(): void {
    if (this.state.totalResults > 0) {
      this.moveTo(0);
    }
  }

  /**
   * 現在の検索結果をハイライト
   */
  private highlightCurrent(): void {
    const currentResult = this.getCurrentResult();
    if (currentResult && this.highlighter) {
      this.highlighter.highlight(currentResult.element);
    }
  }

  /**
   * ハイライトをクリア
   */
  private clearHighlight(): void {
    if (this.highlighter) {
      this.highlighter.clearHighlight();
    }
  }

  /**
   * 現在の検索結果をビューポートに表示
   */
  private scrollToCurrentResult(): void {
    const currentResult = this.getCurrentResult();
    if (currentResult) {
      scrollElementIntoView(currentResult.element);
    }
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    this.clearHighlight();
    this.searchResults = [];
    this.state = {
      currentIndex: -1,
      totalResults: 0,
      isHelpVisible: false,
      isEnabled: false,
    };
  }
}

/**
 * 検索結果のハイライト表示を管理するクラス
 */
export class ResultHighlighter {
  private static readonly HIGHLIGHT_CLASS = 'gss-highlighted';
  private static readonly HIGHLIGHT_STYLE = `
    .${ResultHighlighter.HIGHLIGHT_CLASS} {
      position: relative !important;
      border-left: 4px solid #25dbb6 !important;
      padding-left: 16px !important;
      margin-left: -20px !important;
      border-radius: 4px !important;
    }
    
    .${ResultHighlighter.HIGHLIGHT_CLASS}::before {
      content: '' !important;
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      right: 0 !important;
      bottom: 0 !important;
      background-color: rgba(37, 219, 182, 0.1) !important;
      border-radius: 4px !important;
      pointer-events: none !important;
      z-index: 1 !important;
    }
  `;

  private currentHighlighted: HTMLElement | null = null;
  private styleElement: HTMLStyleElement | null = null;

  constructor() {
    this.injectStyles();
  }

  /**
   * 要素をハイライト
   */
  highlight(element: HTMLElement): void {
    // 前のハイライトをクリア
    this.clearHighlight();

    // 新しい要素をハイライト
    element.classList.add(ResultHighlighter.HIGHLIGHT_CLASS);
    this.currentHighlighted = element;
  }

  /**
   * ハイライトをクリア
   */
  clearHighlight(): void {
    if (this.currentHighlighted) {
      this.currentHighlighted.classList.remove(ResultHighlighter.HIGHLIGHT_CLASS);
      this.currentHighlighted = null;
    }
  }

  /**
   * ハイライト用のスタイルを注入
   */
  private injectStyles(): void {
    if (this.styleElement) {
      return; // 既に注入済み
    }

    this.styleElement = document.createElement('style');
    this.styleElement.textContent = ResultHighlighter.HIGHLIGHT_STYLE;
    document.head.appendChild(this.styleElement);
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    this.clearHighlight();

    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }
  }
}
