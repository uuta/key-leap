import { findGoogleElement } from '@/utils/selectors.js';

export type DOMChangeCallback = () => void;

/**
 * Google検索ページの動的DOM変更を監視するクラス
 */
export class DOMObserver {
  private observer: MutationObserver | null = null;
  private callbacks: Set<DOMChangeCallback> = new Set();
  private searchContainer: HTMLElement | null = null;

  /**
   * DOM監視を開始
   */
  observe(): void {
    if (this.observer) {
      return; // 既に監視中
    }

    // 検索結果コンテナを取得
    this.searchContainer = findGoogleElement('searchContainer');
    
    if (!this.searchContainer) {
      console.warn('Search container not found, cannot observe DOM changes');
      return;
    }

    // MutationObserverを作成
    this.observer = new MutationObserver((mutations) => {
      this.handleMutations(mutations);
    });

    // 監視設定：子要素の追加・削除、属性変更を監視
    this.observer.observe(this.searchContainer, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style'], // パフォーマンス向上のため特定の属性のみ
    });

    console.debug('DOM observer started');
  }

  /**
   * DOM監視を停止
   */
  disconnect(): void {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
      console.debug('DOM observer stopped');
    }
  }

  /**
   * 変更通知コールバックを追加
   */
  addCallback(callback: DOMChangeCallback): void {
    this.callbacks.add(callback);
  }

  /**
   * 変更通知コールバックを削除
   */
  removeCallback(callback: DOMChangeCallback): void {
    this.callbacks.delete(callback);
  }

  /**
   * 全ての変更通知コールバックをクリア
   */
  clearCallbacks(): void {
    this.callbacks.clear();
  }

  /**
   * 一時的に監視を停止（タブ切り替え時など）
   */
  pause(): void {
    if (this.observer && this.searchContainer) {
      this.observer.disconnect();
      console.debug('DOM observer paused');
    }
  }

  /**
   * 監視を再開
   */
  resume(): void {
    if (this.observer && this.searchContainer) {
      this.observer.observe(this.searchContainer, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeOldValue: true,
      });
      console.debug('DOM observer resumed');
    }
  }

  /**
   * DOM変更を処理
   */
  private handleMutations(mutations: MutationRecord[]): void {
    let shouldNotify = false;

    for (const mutation of mutations) {
      if (this.isRelevantMutation(mutation)) {
        shouldNotify = true;
        break;
      }
    }

    if (shouldNotify) {
      // デバウンス処理：短時間に連続した変更をまとめる
      this.debounceNotify();
    }
  }

  /**
   * 検索結果に関連する変更かどうかを判定
   */
  private isRelevantMutation(mutation: MutationRecord): boolean {
    // 子要素の追加・削除
    if (mutation.type === 'childList') {
      const addedNodes = Array.from(mutation.addedNodes);
      const removedNodes = Array.from(mutation.removedNodes);
      
      // 検索結果要素の追加・削除をチェック
      return addedNodes.some(node => this.isSearchResultRelated(node)) ||
             removedNodes.some(node => this.isSearchResultRelated(node));
    }

    // 属性変更（表示・非表示の切り替えなど）
    if (mutation.type === 'attributes') {
      const target = mutation.target as Element;
      return this.isSearchResultRelated(target);
    }

    return false;
  }

  /**
   * ノードが検索結果に関連するかどうかを判定
   */
  private isSearchResultRelated(node: Node): boolean {
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return false;
    }

    const element = node as Element;
    
    // 検索結果要素のクラス名をチェック
    const searchResultClasses = ['g', 'tF2opi', 'yuRUbf', 'kCrYT'];
    
    return searchResultClasses.some(className => 
      element.classList.contains(className) ||
      element.querySelector(`.${className}`) !== null
    );
  }

  private debounceTimer: number | null = null;

  /**
   * 変更通知をデバウンス処理
   */
  private debounceNotify(): void {
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
    }

    this.debounceTimer = window.setTimeout(() => {
      this.notifyCallbacks();
      this.debounceTimer = null;
    }, 50); // 50msのデバウンス
  }

  /**
   * 登録されたコールバック関数を実行
   */
  private notifyCallbacks(): void {
    console.debug('DOM change detected, notifying callbacks');
    
    this.callbacks.forEach(callback => {
      try {
        callback();
      } catch (error) {
        console.error('Error in DOM change callback:', error);
      }
    });
  }

  /**
   * 現在の監視状態を取得
   */
  isObserving(): boolean {
    return this.observer !== null;
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    this.disconnect();
    this.clearCallbacks();
    
    if (this.debounceTimer !== null) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
  }
}