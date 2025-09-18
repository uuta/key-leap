import { DOMObserver } from '@/modules/DOMObserver.js';
import { KeyboardHandler } from '@/modules/KeyboardHandler.js';
import { NavigationController, ResultHighlighter } from '@/modules/NavigationController.js';
import { PaginationController } from '@/modules/PaginationController.js';
import { HelpOverlay } from '@/modules/HelpOverlay.js';
import type { ShortcutAction } from '@/types/index.js';

const INIT_TIME = 100;
/**
 * Google検索ショートカット拡張機能のメインクラス
 */
class GoogleSearchShortcuts {
  private keyboardHandler = new KeyboardHandler();
  private resultHighlighter = new ResultHighlighter();
  private navigationController = new NavigationController(this.resultHighlighter);
  private paginationController = new PaginationController();
  private helpOverlay = new HelpOverlay();
  private domObserver = new DOMObserver();

  private isInitialized = false;
  private initStartTime = 0;

  /**
   * 拡張機能を初期化
   */
  async init(): Promise<void> {
    this.initStartTime = performance.now();

    try {
      console.debug('Google Search Shortcuts: Initializing...');

      // DOM が準備完了まで待機
      await this.waitForDOM();

      // 各モジュールを初期化
      this.initializeModules();

      // DOM変更の監視を開始
      this.startDOMObservation();

      this.isInitialized = true;

      const initTime = performance.now() - this.initStartTime;

      // 初期化完了を確認
      if (initTime > INIT_TIME) {
        console.warn(
          `Initialization took ${initTime.toFixed(2)}ms, which exceeds the 100ms target`
        );
      }
    } catch (error) {
      console.error('Google Search Shortcuts: Initialization failed', error);
      this.handleInitializationError(error);
    }
  }

  /**
   * DOM準備完了まで待機
   */
  private async waitForDOM(): Promise<void> {
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
      return;
    }

    return new Promise((resolve) => {
      const handler = () => {
        document.removeEventListener('DOMContentLoaded', handler);
        resolve();
      };
      document.addEventListener('DOMContentLoaded', handler);
    });
  }

  /**
   * 各モジュールを初期化
   */
  private initializeModules(): void {
    // 検索結果の初期読み込み
    this.navigationController.refreshSearchResults();

    // 最初の検索結果にフォーカス（検索結果が存在する場合のみ）
    const state = this.navigationController.getState();
    if (state.totalResults > 0) {
      this.navigationController.moveToFirst();
    }

    // キーボードハンドラーの初期化
    this.keyboardHandler.init((action: ShortcutAction) => {
      this.handleShortcutAction(action);
    });

    // ページ遷移コールバックを設定
    this.paginationController.setPageTransitionCallback(() => {
      this.handlePageTransition();
    });

    console.debug('All modules initialized');
  }

  /**
   * DOM変更の監視を開始
   */
  private startDOMObservation(): void {
    // DOM変更時のコールバックを設定
    this.domObserver.addCallback(() => {
      this.handleDOMChange();
    });

    // 監視を開始
    this.domObserver.observe();
  }

  /**
   * ショートカットアクションを処理
   */
  private handleShortcutAction(action: ShortcutAction): void {
    try {
      switch (action) {
        case 'moveNext':
          this.navigationController.moveToNext();
          break;

        case 'movePrevious':
          this.navigationController.moveToPrevious();
          break;

        case 'selectCurrent':
          this.navigationController.selectCurrent();
          break;

        case 'navigateNext':
          this.paginationController.navigateNext();
          break;

        case 'navigatePrevious':
          this.paginationController.navigatePrevious();
          break;

        case 'toggleHelp':
          this.toggleHelpOverlay();
          break;

        default:
          console.warn(`Unknown shortcut action: ${action}`);
      }
    } catch (error) {
      console.error(`Error handling shortcut action ${action}:`, error);
    }
  }

  /**
   * ヘルプオーバーレイの表示切り替え
   */
  private toggleHelpOverlay(): void {
    if (this.helpOverlay.getIsVisible()) {
      this.helpOverlay.hide();
      this.keyboardHandler.enable();
      return;
    }
    // ヘルプ表示中は他のショートカットを無効化
    this.helpOverlay.show();
    this.keyboardHandler.disable();
  }

  /**
   * DOM変更を処理
   */
  private handleDOMChange(): void {
    try {
      console.debug('DOM change detected, refreshing search results');

      // 検索結果を再取得
      this.navigationController.refreshSearchResults();
    } catch (error) {
      console.error('Error handling DOM change:', error);
    }
  }

  /**
   * ページ遷移完了を処理
   */
  private handlePageTransition(): void {
    try {
      // 検索結果を再取得
      this.navigationController.refreshSearchResults();

      // 最初の検索結果にフォーカス
      this.navigationController.moveToFirst();
    } catch (error) {
      console.error('Error handling page transition:', error);
    }
  }

  /**
   * 初期化エラーを処理
   */
  private handleInitializationError(error: unknown): void {
    try {
      this.destroy();
      console.error('Google Search Shortcuts: Initialization failed, resources cleaned up', error);
    } catch (cleanupError) {
      console.error('Error during cleanup after initialization failure:', cleanupError);
    }
  }

  /**
   * 現在の状態を取得（デバッグ用）
   */
  getStatus() {
    return {
      isInitialized: this.isInitialized,
      navigationState: this.navigationController.getState(),
      paginationInfo: this.paginationController.getPaginationInfo(),
      isHelpVisible: this.helpOverlay.getIsVisible(),
      isKeyboardEnabled: this.keyboardHandler.getEnabled(),
      isDOMObserving: this.domObserver.isObserving(),
    };
  }

  /**
   * 拡張機能を一時的に無効化（タブ切り替え時など）
   */
  disable(): void {
    if (!this.isInitialized) return;

    this.keyboardHandler.disable();
    this.navigationController.disable();
    this.domObserver.pause();

    console.debug('Google Search Shortcuts: Temporarily disabled');
  }

  /**
   * 拡張機能を再度有効化
   */
  enable(): void {
    if (!this.isInitialized) return;

    this.keyboardHandler.enable();
    this.navigationController.enable();
    this.domObserver.resume();

    // 検索結果を再取得して最新の状態に更新
    this.navigationController.refreshSearchResults();

    console.debug('Google Search Shortcuts: Re-enabled');
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    try {
      this.keyboardHandler.destroy();
      this.navigationController.destroy();
      this.paginationController.destroy();
      this.helpOverlay.destroy();
      this.resultHighlighter.destroy();
      this.domObserver.destroy();

      this.isInitialized = false;

      console.debug('Google Search Shortcuts: Destroyed');
    } catch (error) {
      console.error('Error during destruction:', error);
    }
  }
}

/**
 * 拡張機能のエントリーポイント
 */
async function main(): Promise<void> {
  // Google検索結果ページかチェック
  if (
    !window.location.hostname.includes('google.com') ||
    !window.location.pathname.includes('/search')
  ) {
    console.debug('Google Search Shortcuts: Not a Google search page, skipping initialization');
    return;
  }

  // グローバルインスタンスを作成
  const shortcuts = new GoogleSearchShortcuts();

  // デバッグ用にwindowオブジェクトに追加（開発環境のみ）
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
    (window as any).__googleSearchShortcuts = shortcuts;
  }

  // 初期化
  await shortcuts.init();

  // ページ表示時の処理（キャッシュから復帰時も含む）
  window.addEventListener('pageshow', (event) => {
    if (event.persisted && !shortcuts.getStatus().isInitialized) {
      // ページがキャッシュから復元された場合、再初期化
      shortcuts.init();
    }
  });

  // ページ非表示時の処理（軽量な無効化のみ）
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // タブが非表示になった時は一時的に無効化
      shortcuts.disable();
    } else {
      // タブが表示された時は再度有効化
      shortcuts.enable();
    }
  });

  // 完全なアンロード時のみクリーンアップ（オプション）
  // 注意: これを有効にすると、戻るボタンで問題が発生する可能性があります
  // window.addEventListener('beforeunload', () => {
  //   shortcuts.destroy();
  // });

  // エラーハンドリング
  window.addEventListener('error', (event) => {
    console.error('Google Search Shortcuts: Unhandled error', event.error);
  });

  window.addEventListener('unhandledrejection', (event) => {
    console.error('Google Search Shortcuts: Unhandled promise rejection', event.reason);
  });
}

// エントリーポイントを実行
main().catch((error) => {
  console.error('Google Search Shortcuts: Failed to start', error);
});
