import { NavigationController } from '../core/navigation/NavigationController';
import { ShortcutManager } from '../core/shortcuts/ShortcutManager';
import { SiteAdapter } from '../adapters/base/site-adapter';
import { SiteDetector } from '../infrastructure/detection/SiteDetector';
import { HelpOverlay } from '../presentation/overlays/HelpOverlay';
import { GoogleSearchAdapter } from '../adapters/search-engines/google/GoogleSearchAdapter';
import { BingSearchAdapter } from '../adapters/search-engines/bing/BingSearchAdapter';

/**
 * アプリケーションのメインクラス
 * 全体の初期化と依存性注入を管理
 */
export class Application {
  private navigationController: NavigationController;
  private shortcutManager: ShortcutManager;
  private siteDetector: SiteDetector;
  private currentAdapter: SiteAdapter | null = null;
  private helpOverlay: HelpOverlay;
  private initialized = false;

  constructor() {
    this.navigationController = new NavigationController();
    this.shortcutManager = new ShortcutManager();
    this.siteDetector = new SiteDetector();
    this.helpOverlay = new HelpOverlay();

    // アダプターを登録
    this.registerAdapters();

    // ショートカットを設定
    this.setupShortcuts();
  }

  /**
   * アプリケーションを初期化
   */
  async initialize(): Promise<void> {
    if (this.initialized) return;

    // 現在のページに適したアダプターを検出
    const adapter = this.siteDetector.detectAdapter();
    if (!adapter) {
      console.log('No suitable adapter found for this page');
      return;
    }

    // アダプター固有の待機処理
    await adapter.waitForResults();

    this.currentAdapter = adapter;
    await adapter.initialize();

    // 検索結果を取得してナビゲーションコントローラーに設定
    const searchResults = adapter.extractSearchResults();
    if (searchResults) {
      this.navigationController.setCollection(searchResults);

      // 初期表示で最初の検索結果を自動的にfocus
      if (searchResults.items.length > 0) {
        console.log('Auto-focusing first search result on page load');
        this.navigationController.first();
      }
    }

    // DOM変更を監視
    adapter.observeChanges(() => {
      this.handleDOMChange();
    });

    // キーボードイベントの監視を開始
    this.shortcutManager.startListening();

    this.initialized = true;
    console.log('Navigation application initialized successfully');
  }

  /**
   * アプリケーションを破棄
   */
  destroy(): void {
    if (this.currentAdapter) {
      this.currentAdapter.destroy();
    }

    this.navigationController.destroy();
    this.shortcutManager.destroy();
    this.helpOverlay.destroy();

    this.initialized = false;
  }

  /**
   * アダプターを登録
   */
  private registerAdapters(): void {
    // Google検索アダプター
    this.siteDetector.registerAdapter(new GoogleSearchAdapter());

    // Bing検索アダプター
    this.siteDetector.registerAdapter(new BingSearchAdapter());

    // 今後ここに他のアダプターを追加
    // this.siteDetector.registerAdapter(new DuckDuckGoSearchAdapter());
    // this.siteDetector.registerAdapter(new GenericPaginationAdapter());
  }

  /**
   * ショートカットを設定
   */
  private setupShortcuts(): void {
    // ナビゲーションショートカット
    this.shortcutManager.register({ key: 'j', action: 'next', description: 'Next result' }, () => {
      this.navigationController.next();
    });

    this.shortcutManager.register(
      { key: 'k', action: 'previous', description: 'Previous result' },
      () => {
        this.navigationController.previous();
      }
    );

    this.shortcutManager.register(
      { key: 'Enter', action: 'select', description: 'Open result' },
      () => {
        this.navigationController.select();
      }
    );

    this.shortcutManager.register(
      { key: 'g', action: 'first', description: 'First result' },
      () => {
        this.navigationController.first();
      }
    );

    this.shortcutManager.register(
      { key: 'G', modifiers: ['shift'], action: 'last', description: 'Last result' },
      () => {
        this.navigationController.last();
      }
    );

    // 数字キーでダイレクトジャンプ
    for (let i = 1; i <= 9; i++) {
      this.shortcutManager.register(
        { key: i.toString(), action: `goto-${i}`, description: `Go to result ${i}` },
        () => {
          this.navigationController.goTo(i - 1);
        }
      );
    }

    // ヘルプ表示
    this.shortcutManager.register(
      { key: '?', modifiers: ['shift'], action: 'help', description: 'Show help' },
      () => {
        this.helpOverlay.toggle(this.shortcutManager.getShortcuts());
      }
    );

    // ページネーション
    this.shortcutManager.register(
      { key: 'h', action: 'prev-page', description: 'Previous page' },
      () => {
        this.navigateToPreviousPage();
      }
    );

    this.shortcutManager.register(
      { key: 'l', action: 'next-page', description: 'Next page' },
      () => {
        this.navigateToNextPage();
      }
    );

    // ナビゲーション有効/無効切り替え
    this.shortcutManager.register(
      { key: 'Escape', action: 'toggle', description: 'Toggle navigation' },
      () => {
        const state = this.navigationController.getState();
        if (state.enabled) {
          this.navigationController.disable();
          return;
        }
        this.navigationController.enable();
      }
    );
  }

  /**
   * DOM変更時の処理
   */
  private handleDOMChange(): void {
    console.log('DOM changed, refreshing navigation...');
    this.navigationController.refresh();
  }

  /**
   * 前のページへ移動
   */
  private navigateToPreviousPage(): void {
    const prevLink = document.querySelector<HTMLAnchorElement>('#pnprev');
    if (prevLink) {
      console.log('Navigating to previous page');
      prevLink.click();
    } else {
      console.log('No previous page link found');
    }
  }

  /**
   * 次のページへ移動
   */
  private navigateToNextPage(): void {
    const nextLink = document.querySelector<HTMLAnchorElement>('#pnnext');
    if (nextLink) {
      console.log('Navigating to next page');
      nextLink.click();
    } else {
      console.log('No next page link found');
    }
  }
}

/**
 * グローバルインスタンス
 */
let app: Application | null = null;

/**
 * アプリケーションを起動
 */
export function startApplication(): void {
  if (app) {
    app.destroy();
  }

  app = new Application();
  app.initialize().catch((error) => {
    console.error('Failed to initialize navigation application:', error);
  });
}

/**
 * アプリケーションを停止
 */
export function stopApplication(): void {
  if (app) {
    app.destroy();
    app = null;
  }
}
