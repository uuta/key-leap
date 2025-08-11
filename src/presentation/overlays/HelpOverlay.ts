import { ShortcutDefinition } from '../../core/shortcuts/ShortcutManager';

/**
 * ヘルプオーバーレイ
 * ショートカット一覧を表示
 */
export class HelpOverlay {
  private container: HTMLDivElement | null = null;
  private isVisible = false;

  /**
   * ヘルプを表示
   */
  show(shortcuts: ShortcutDefinition[]): void {
    if (this.isVisible) return;

    this.createOverlay(shortcuts);
    this.isVisible = true;
  }

  /**
   * ヘルプを非表示
   */
  hide(): void {
    if (!this.isVisible || !this.container) return;

    this.container.remove();
    this.container = null;
    this.isVisible = false;
  }

  /**
   * 表示状態を切り替え
   */
  toggle(shortcuts: ShortcutDefinition[]): void {
    if (this.isVisible) {
      this.hide();
      return;
    }
    this.show(shortcuts);
  }

  /**
   * クリーンアップ
   */
  destroy(): void {
    this.hide();
  }

  private createOverlay(shortcuts: ShortcutDefinition[]): void {
    console.info('Creating help overlay with shortcuts:', shortcuts);
    this.container = document.createElement('div');
    this.container.id = 'nav-help-overlay';
    this.container.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      border: 2px solid #4285f4;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      z-index: 9999;
      max-width: 500px;
      max-height: 80vh;
      overflow-y: auto;
    `;

    // タイトル
    const title = document.createElement('h2');
    title.textContent = 'Keyboard Shortcuts';
    title.style.cssText = `
      margin: 0 0 15px 0;
      color: #1a73e8;
      font-size: 18px;
    `;
    this.container.appendChild(title);

    // ショートカットリスト
    const list = document.createElement('dl');
    list.style.cssText = `
      margin: 0;
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 10px;
    `;

    shortcuts.forEach((shortcut) => {
      if (shortcut.enabled === false) return;

      // キー
      const dt = document.createElement('dt');
      dt.style.cssText = `
        font-family: monospace;
        background: #f5f5f5;
        padding: 4px 8px;
        border-radius: 4px;
        text-align: right;
      `;
      dt.textContent = this.formatShortcut(shortcut);

      // 説明
      const dd = document.createElement('dd');
      dd.style.cssText = `
        margin: 0;
        padding: 4px 0;
      `;
      dd.textContent = shortcut.description || shortcut.action;

      list.appendChild(dt);
      list.appendChild(dd);
    });

    this.container.appendChild(list);

    // 閉じるボタン
    const closeButton = document.createElement('button');
    closeButton.textContent = '×';
    closeButton.style.cssText = `
      position: absolute;
      top: 10px;
      right: 10px;
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #666;
    `;
    closeButton.onclick = () => this.hide();
    this.container.appendChild(closeButton);

    // ESCキーで閉じる
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        this.hide();
        document.removeEventListener('keydown', handleEsc);
      }
    };
    document.addEventListener('keydown', handleEsc);

    // DOMに追加
    document.body.appendChild(this.container);
  }

  private formatShortcut(shortcut: ShortcutDefinition): string {
    const parts: string[] = [];

    if (shortcut.modifiers) {
      shortcut.modifiers.forEach((mod) => {
        switch (mod) {
          case 'ctrl':
            parts.push('Ctrl');
            break;
          case 'alt':
            parts.push('Alt');
            break;
          case 'shift':
            parts.push('Shift');
            break;
          case 'meta':
            parts.push('Cmd/Win');
            break;
        }
      });
    }

    parts.push(shortcut.key.toUpperCase());

    return parts.join(' + ');
  }
}
