export type ShortcutDefinition = {
  key: string;
  modifiers?: ('ctrl' | 'alt' | 'shift' | 'meta')[];
  action: string;
  description?: string;
  enabled?: boolean;
};

export type ShortcutHandler = {
  (event: KeyboardEvent): void | boolean;
};

/**
 * ショートカット管理
 */
export class ShortcutManager {
  private shortcuts: Map<string, ShortcutDefinition> = new Map();
  private handlers: Map<string, ShortcutHandler> = new Map();
  private enabled = true;
  private listener: ((event: Event) => void) | null = null;

  constructor() {
    this.handleKeyPress = this.handleKeyPress.bind(this);
  }

  /**
   * ショートカットを登録
   */
  register(shortcut: ShortcutDefinition, handler: ShortcutHandler): void {
    const id = this.getShortcutId(shortcut);
    this.shortcuts.set(id, shortcut);
    this.handlers.set(shortcut.action, handler);
  }

  /**
   * 複数のショートカットを一括登録
   */
  registerMany(shortcuts: Array<{ shortcut: ShortcutDefinition; handler: ShortcutHandler }>): void {
    shortcuts.forEach(({ shortcut, handler }) => {
      this.register(shortcut, handler);
    });
  }

  /**
   * ショートカットを解除
   */
  unregister(action: string): void {
    for (const [id, shortcut] of this.shortcuts.entries()) {
      if (shortcut.action === action) {
        this.shortcuts.delete(id);
        this.handlers.delete(action);
        break;
      }
    }
  }

  /**
   * キーボードイベントの監視を開始
   */
  startListening(element: Element = document.body): void {
    if (this.listener) {
      this.stopListening();
    }

    const keydownHandler = (event: Event) => {
      this.handleKeyPress(event as KeyboardEvent);
    };

    element.addEventListener('keydown', keydownHandler);
    this.listener = keydownHandler;
  }

  /**
   * キーボードイベントの監視を停止
   */
  stopListening(element: Element = document.body): void {
    if (this.listener) {
      element.removeEventListener('keydown', this.listener);
      this.listener = null;
    }
  }

  /**
   * ショートカット処理を有効化
   */
  enable(): void {
    this.enabled = true;
  }

  /**
   * ショートカット処理を無効化
   */
  disable(): void {
    this.enabled = false;
  }

  /**
   * 登録済みショートカットの一覧を取得
   */
  getShortcuts(): ShortcutDefinition[] {
    return Array.from(this.shortcuts.values());
  }

  /**
   * クリーンアップ
   */
  destroy(): void {
    this.stopListening();
    this.shortcuts.clear();
    this.handlers.clear();
  }

  private handleKeyPress(event: KeyboardEvent): void {
    if (!this.enabled) return;

    // 入力フィールドでは無効化
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      return;
    }

    const id = this.getEventId(event);
    const shortcut = this.shortcuts.get(id);

    if (shortcut && shortcut.enabled !== false) {
      const handler = this.handlers.get(shortcut.action);
      if (handler) {
        const result = handler(event);
        if (result !== false) {
          event.preventDefault();
          event.stopPropagation();
        }
      }
    }
  }

  private getShortcutId(shortcut: ShortcutDefinition): string {
    const modifiers = shortcut.modifiers || [];
    const parts = [...modifiers.sort(), shortcut.key.toLowerCase()];
    return parts.join('+');
  }

  private getEventId(event: KeyboardEvent): string {
    const modifiers: string[] = [];
    if (event.ctrlKey) modifiers.push('ctrl');
    if (event.altKey) modifiers.push('alt');
    if (event.shiftKey) modifiers.push('shift');
    if (event.metaKey) modifiers.push('meta');

    const parts = [...modifiers.sort(), event.key.toLowerCase()];
    return parts.join('+');
  }
}
