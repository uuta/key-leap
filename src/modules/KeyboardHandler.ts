import { SHORTCUTS_CONFIG } from '@/config/shortcuts.js';
import { isInputElement } from '@/utils/selectors.js';
import type { ShortcutAction } from '@/types/index.js';

export type KeyboardActionCallback = (action: ShortcutAction) => void;

/**
 * キーボードイベントを処理し、ショートカットアクションにマッピングするクラス
 */
export class KeyboardHandler {
  private actionCallback: KeyboardActionCallback | null = null;  
  private isEnabled = true;
  private keydownHandler: ((event: KeyboardEvent) => void) | null = null;

  /**
   * キーボードハンドラを初期化
   */
  init(callback: KeyboardActionCallback): void {
    this.actionCallback = callback;
    this.attachEventListeners();
    console.debug('Keyboard handler initialized');
  }

  /**
   * キーボードハンドラを破棄
   */
  destroy(): void {
    this.detachEventListeners();
    this.actionCallback = null;
    console.debug('Keyboard handler destroyed');
  }

  /**
   * キーボードショートカットを有効化
   */
  enable(): void {
    this.isEnabled = true;
  }

  /**
   * キーボードショートカットを無効化
   */
  disable(): void {
    this.isEnabled = false;
  }

  /**
   * 現在の有効状態を取得
   */
  getEnabled(): boolean {
    return this.isEnabled;
  }

  /**
   * イベントリスナーを登録
   */
  private attachEventListeners(): void {
    if (this.keydownHandler) {
      return; // 既に登録済み
    }

    this.keydownHandler = (event: KeyboardEvent) => {
      this.handleKeydown(event);
    };

    document.addEventListener('keydown', this.keydownHandler, true);
  }

  /**
   * イベントリスナーを解除
   */
  private detachEventListeners(): void {
    if (this.keydownHandler) {
      document.removeEventListener('keydown', this.keydownHandler, true);
      this.keydownHandler = null;
    }
  }

  /**
   * キーダウンイベントを処理
   */
  private handleKeydown(event: KeyboardEvent): void {
    // 無効化されている場合は処理しない
    if (!this.isEnabled) {
      return;
    }

    // 入力フィールドにフォーカスがある場合は処理しない
    if (this.isInputFieldFocused(event.target)) {
      return;
    }

    // モディファイアキーの状態をチェック
    if (event.ctrlKey || event.altKey || event.metaKey) {
      return; // 修飾キーが押されている場合は処理しない
    }

    const action = this.getActionForKey(event.key);
    
    if (action) {
      // デフォルト動作を防止
      event.preventDefault();
      event.stopPropagation();
      
      // アクションを実行
      this.executeAction(action);
    }
  }

  /**
   * キーに対応するアクションを取得
   */
  private getActionForKey(key: string): ShortcutAction | null {
    for (const [action, config] of Object.entries(SHORTCUTS_CONFIG)) {
      if (config.keys.includes(key)) {
        return action as ShortcutAction;
      }
    }
    return null;
  }

  /**
   * アクションを実行
   */
  private executeAction(action: ShortcutAction): void {
    if (!this.actionCallback) {
      console.warn('No action callback registered');
      return;
    }

    try {
      console.debug(`Executing keyboard action: ${action}`);
      this.actionCallback(action);
    } catch (error) {
      console.error(`Error executing keyboard action ${action}:`, error);
    }
  }

  /**
   * 入力フィールドにフォーカスがあるかチェック
   */
  private isInputFieldFocused(target: EventTarget | null): boolean {
    if (!target || !(target instanceof Element)) {
      return false;
    }

    return isInputElement(target);
  }

  /**
   * 特定のキーが処理対象かチェック（テスト用）
   */
  isKeyHandled(key: string): boolean {
    return this.getActionForKey(key) !== null;
  }

  /**
   * 現在のショートカット設定を取得（デバッグ用）
   */
  getShortcutConfig() {
    return SHORTCUTS_CONFIG;
  }
}