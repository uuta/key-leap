import { NavigationController } from '../core/navigation/NavigationController';
import { ShortcutManager } from '../core/shortcuts/ShortcutManager';
import { SiteAdapter } from '../adapters/base/site-adapter';
import { SiteDetector } from '../infrastructure/detection/SiteDetector';
import { HelpOverlay } from '../presentation/overlays/HelpOverlay';
import { GoogleSearchAdapter } from '../adapters/search-engines/google/GoogleSearchAdapter';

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

    console.log('Initializing navigation application...');

    // 現在のページに適したアダプターを検出
    const adapter = this.siteDetector.detectAdapter();
    if (!adapter) {
      console.log('No suitable adapter found for this page');
      return;
    }

    this.currentAdapter = adapter;
    await adapter.initialize();

    // 検索結果を取得してナビゲーションコントローラーに設定
    const searchResults = adapter.extractSearchResults();
    if (searchResults) {
      this.navigationController.setCollection(searchResults);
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

    // 今後ここに他のアダプターを追加
    // this.siteDetector.registerAdapter(new BingSearchAdapter());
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

    // ナビゲーション有効/無効切り替え
    this.shortcutManager.register(
      { key: 'Escape', action: 'toggle', description: 'Toggle navigation' },
      () => {
        const state = this.navigationController.getState();
        if (state.enabled) {
          this.navigationController.disable();
        } else {
          this.navigationController.enable();
        }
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
