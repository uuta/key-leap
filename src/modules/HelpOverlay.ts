import { HELP_SHORTCUTS } from '@/config/shortcuts.js';

/**
 * ショートカットヘルプのオーバーレイ表示を管理するクラス
 */
export class HelpOverlay {
  private static readonly OVERLAY_ID = 'gss-help-overlay';
  private static readonly OVERLAY_STYLE = `
    #${HelpOverlay.OVERLAY_ID} {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      background-color: rgba(0, 0, 0, 0.7) !important;
      z-index: 2147483647 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif !important;
      opacity: 0 !important;
      transition: opacity 0.3s ease !important;
    }

    #${HelpOverlay.OVERLAY_ID}.show {
      opacity: 1 !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-content {
      background: white !important;
      border-radius: 12px !important;
      padding: 32px !important;
      max-width: 500px !important;
      width: 90% !important;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3) !important;
      transform: scale(0.9) !important;
      transition: transform 0.3s ease !important;
    }

    #${HelpOverlay.OVERLAY_ID}.show .help-content {
      transform: scale(1) !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-title {
      margin: 0 0 24px 0 !important;
      font-size: 24px !important;
      font-weight: 600 !important;
      color: #1f2937 !important;
      text-align: center !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-shortcuts {
      list-style: none !important;
      padding: 0 !important;
      margin: 0 !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-shortcut {
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      padding: 12px 0 !important;
      border-bottom: 1px solid #e5e7eb !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-shortcut:last-child {
      border-bottom: none !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-shortcut-keys {
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace !important;
      background: #f3f4f6 !important;
      padding: 4px 8px !important;
      border-radius: 4px !important;
      font-size: 14px !important;
      font-weight: 500 !important;
      color: #374151 !important;
      border: 1px solid #d1d5db !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-shortcut-description {
      color: #4b5563 !important;
      font-size: 14px !important;
      margin-left: 16px !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-footer {
      margin-top: 24px !important;
      text-align: center !important;
      font-size: 12px !important;
      color: #6b7280 !important;
    }

    #${HelpOverlay.OVERLAY_ID} .help-close-hint {
      font-weight: 500 !important;
      color: #4b5563 !important;
    }
  `;

  private overlayElement: HTMLElement | null = null;
  private styleElement: HTMLStyleElement | null = null;
  private isVisible = false;
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;

  constructor() {
    this.injectStyles();
  }

  /**
   * ヘルプオーバーレイを表示
   */
  show(): void {
    if (this.isVisible) {
      return;
    }

    this.createOverlayElement();
    this.attachKeyboardListeners();
    this.isVisible = true;

    // アニメーションのために少し遅らせてshowクラスを追加
    requestAnimationFrame(() => {
      if (this.overlayElement) {
        this.overlayElement.classList.add('show');
      }
    });

    console.debug('Help overlay shown');
  }

  /**
   * ヘルプオーバーレイを非表示
   */
  hide(): void {
    if (!this.isVisible || !this.overlayElement) {
      return;
    }

    // フェードアウトアニメーション
    this.overlayElement.classList.remove('show');

    // アニメーション完了後に要素を削除
    setTimeout(() => {
      this.removeOverlayElement();
      this.detachKeyboardListeners();
      this.isVisible = false;
      console.debug('Help overlay hidden');
    }, 300);
  }

  /**
   * ヘルプオーバーレイの表示/非表示を切り替え
   */
  toggle(): void {
    if (this.isVisible) {
      this.hide();
    } else {
      this.show();
    }
  }

  /**
   * 現在の表示状態を取得
   */
  getIsVisible(): boolean {
    return this.isVisible;
  }

  /**
   * オーバーレイ要素を作成してDOMに追加
   */
  private createOverlayElement(): void {
    if (this.overlayElement) {
      return; // 既に作成済み
    }

    this.overlayElement = document.createElement('div');
    this.overlayElement.id = HelpOverlay.OVERLAY_ID;
    this.overlayElement.innerHTML = this.generateOverlayHTML();

    // オーバーレイのクリックで閉じる
    this.overlayElement.addEventListener('click', (event) => {
      if (event.target === this.overlayElement) {
        this.hide();
      }
    });

    document.body.appendChild(this.overlayElement);
  }

  /**
   * オーバーレイ要素をDOMから削除
   */
  private removeOverlayElement(): void {
    if (this.overlayElement) {
      this.overlayElement.remove();
      this.overlayElement = null;
    }
  }

  /**
   * オーバーレイのHTMLを生成
   */
  private generateOverlayHTML(): string {
    const shortcutsHTML = HELP_SHORTCUTS.map(shortcut => `
      <li class="help-shortcut">
        <span class="help-shortcut-keys">${shortcut.keys}</span>
        <span class="help-shortcut-description">${shortcut.description}</span>
      </li>
    `).join('');

    return `
      <div class="help-content">
        <h2 class="help-title">キーボードショートカット</h2>
        <ul class="help-shortcuts">
          ${shortcutsHTML}
        </ul>
        <div class="help-footer">
          <div class="help-close-hint">ESC または ? キーで閉じる</div>
        </div>
      </div>
    `;
  }

  /**
   * ヘルプ表示中のキーボードリスナーを設定
   */
  private attachKeyboardListeners(): void {
    if (this.keydownHandler) {
      return; // 既に設定済み
    }

    this.keydownHandler = (event: KeyboardEvent) => {
      // ヘルプ表示中は他のショートカットを無効化
      if (event.key === 'Escape' || event.key === '?') {
        event.preventDefault();
        event.stopPropagation();
        this.hide();
      } else {
        // その他のキーは無効化
        event.preventDefault();
        event.stopPropagation();
      }
    };

    // キャプチャフェーズで最優先で処理
    document.addEventListener('keydown', this.keydownHandler, true);
  }

  /**
   * キーボードリスナーを解除
   */
  private detachKeyboardListeners(): void {
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
  }

  /**
   * ヘルプ用のスタイルを注入
   */
  private injectStyles(): void {
    if (this.styleElement) {
      return; // 既に注入済み
    }

    this.styleElement = document.createElement('style');
    this.styleElement.textContent = HelpOverlay.OVERLAY_STYLE;
    document.head.appendChild(this.styleElement);
  }

  /**
   * リソースを解放
   */
  destroy(): void {
    this.hide();

    if (this.styleElement) {
      this.styleElement.remove();
      this.styleElement = null;
    }

    this.detachKeyboardListeners();
  }
}