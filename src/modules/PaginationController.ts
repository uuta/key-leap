import { findGoogleElement } from '@/utils/selectors.js';
import type { NavigationDirection } from '@/types/index.js';

export type PageTransitionCallback = () => void;

/**
 * Google検索結果のページネーションを制御するクラス
 */
export class PaginationController {
  private pageTransitionCallback: PageTransitionCallback | null = null;
  private isTransitioning = false;

  /**
   * ページ遷移完了時のコールバックを設定
   */
  setPageTransitionCallback(callback: PageTransitionCallback): void {
    this.pageTransitionCallback = callback;
  }

  /**
   * 次のページに移動
   */
  navigateNext(): void {
    this.navigateTo('next');
  }

  /**
   * 前のページに移動
   */
  navigatePrevious(): void {
    this.navigateTo('previous');
  }

  /**
   * 指定された方向のページに移動
   */
  private navigateTo(direction: NavigationDirection): void {
    if (this.isTransitioning) {
      console.debug('Page transition already in progress');
      return;
    }

    const paginationLink = this.findPaginationLink(direction);
    
    if (!paginationLink) {
      console.debug(`No ${direction} page link found`);
      return;
    }

    // リンクが無効化されているかチェック
    if (this.isLinkDisabled(paginationLink)) {
      console.debug(`${direction} page link is disabled`);
      return;
    }

    this.performPageTransition(paginationLink, direction);
  }

  /**
   * ページネーションリンクを検索
   */
  private findPaginationLink(direction: NavigationDirection): HTMLAnchorElement | null {
    const selectorType = direction === 'next' ? 'paginationNext' : 'paginationPrev';
    const element = findGoogleElement(selectorType);
    
    if (element && element.tagName === 'A') {
      return element as HTMLAnchorElement;
    }
    
    // 親要素内でアンカータグを検索
    if (element) {
      const link = element.querySelector('a') as HTMLAnchorElement | null;
      if (link) {
        return link;
      }
    }
    
    return null;
  }

  /**
   * リンクが無効化されているかチェック
   */
  private isLinkDisabled(link: HTMLAnchorElement): boolean {
    // href属性がない、または空の場合
    if (!link.href || link.href === location.href) {
      return true;
    }

    // aria-disabled属性がtrueの場合
    if (link.getAttribute('aria-disabled') === 'true') {
      return true;
    }

    // disabledクラスがある場合
    if (link.classList.contains('disabled') || link.classList.contains('fl')) {
      return true;
    }

    // 親要素が無効化されている場合
    const parent = link.parentElement;
    if (parent && parent.classList.contains('disabled')) {
      return true;
    }

    return false;
  }

  /**
   * ページ遷移を実行
   */
  private performPageTransition(link: HTMLAnchorElement, direction: NavigationDirection): void {
    this.isTransitioning = true;
    
    console.debug(`Navigating to ${direction} page: ${link.href}`);
    
    // ページ遷移の監視を開始
    this.setupPageTransitionListener();
    
    // リンクをクリックしてページ遷移
    link.click();
  }

  /**
   * ページ遷移の完了を監視
   */
  private setupPageTransitionListener(): void {
    // ページの読み込み完了を監視
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', this.handlePageTransitionComplete.bind(this), { once: true });
    } else {
      // すでに読み込み完了している場合は少し待ってからコールバックを実行
      setTimeout(() => {
        this.handlePageTransitionComplete();
      }, 100);
    }

    // 保険として、一定時間後に強制的にコールバックを実行
    setTimeout(() => {
      if (this.isTransitioning) {
        console.warn('Page transition timeout, forcing completion');
        this.handlePageTransitionComplete();
      }
    }, 5000);
  }

  /**
   * ページ遷移完了を処理
   */
  private handlePageTransitionComplete(): void {
    if (!this.isTransitioning) {
      return;
    }

    this.isTransitioning = false;
    
    console.debug('Page transition completed');
    
    // 少し待ってからコールバックを実行（DOMが完全に更新されるのを待つ）
    setTimeout(() => {
      if (this.pageTransitionCallback) {
        try {
          this.pageTransitionCallback();
        } catch (error) {
          console.error('Error in page transition callback:', error);
        }
      }
    }, 200);
  }

  /**
   * 現在のページが最初のページかどうかをチェック
   */
  isFirstPage(): boolean {
    const prevLink = this.findPaginationLink('previous');
    return !prevLink || this.isLinkDisabled(prevLink);
  }

  /**
   * 現在のページが最後のページかどうかをチェック
   */
  isLastPage(): boolean {
    const nextLink = this.findPaginationLink('next');
    return !nextLink || this.isLinkDisabled(nextLink);
  }

  /**
   * 現在のページ番号を取得（可能な場合）
   */
  getCurrentPageNumber(): number | null {
    // URLのstartパラメータから推測
    const urlParams = new URLSearchParams(window.location.search);
    const start = urlParams.get('start');
    
    if (start) {
      const startNum = parseInt(start, 10);
      return Math.floor(startNum / 10) + 1; // Googleは通常10件ずつ表示
    }
    
    // startパラメータがない場合は1ページ目
    return 1;
  }

  /**
   * ページネーション情報を取得
   */
  getPaginationInfo() {
    return {
      currentPage: this.getCurrentPageNumber(),
      isFirstPage: this.isFirstPage(),
      isLastPage: this.isLastPage(),
      canGoNext: !this.isLastPage(),
      canGoPrevious: !this.isFirstPage(),
      isTransitioning: this.isTransitioning,
    };
  }

  /**
   * 現在の遷移状態を取得
   */
  getIsTransitioning(): boolean {
    return this.isTransitioning;
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    this.pageTransitionCallback = null;
    this.isTransitioning = false;
  }
}