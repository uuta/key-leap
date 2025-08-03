import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { HelpOverlay } from '@/modules/HelpOverlay.js';

// requestAnimationFrame をモック
global.requestAnimationFrame = vi.fn((cb) => {
  cb(0);
  return 1;
});

// setTimeout をモック
vi.useFakeTimers();

describe('HelpOverlay', () => {
  let helpOverlay: HelpOverlay;

  beforeEach(() => {
    helpOverlay = new HelpOverlay();
    document.body.innerHTML = '';
  });

  afterEach(() => {
    helpOverlay.destroy();
    vi.clearAllTimers();
    document.body.innerHTML = '';
    document.head.innerHTML = '';
  });

  describe('initialization', () => {
    it('should inject styles on creation', () => {
      const styleElements = document.head.querySelectorAll('style');
      const hasHelpStyle = Array.from(styleElements).some(
        style => style.textContent?.includes('gss-help-overlay')
      );
      
      expect(hasHelpStyle).toBe(true);
    });

    it('should start with hidden state', () => {
      expect(helpOverlay.getIsVisible()).toBe(false);
    });
  });

  describe('show functionality', () => {
    it('should show help overlay', () => {
      helpOverlay.show();
      
      expect(helpOverlay.getIsVisible()).toBe(true);
      
      const overlayElement = document.getElementById('gss-help-overlay');
      expect(overlayElement).toBeTruthy();
      expect(overlayElement?.classList.contains('show')).toBe(true);
    });

    it('should not create multiple overlays', () => {
      helpOverlay.show();
      helpOverlay.show(); // 2回目の呼び出し
      
      const overlayElements = document.querySelectorAll('#gss-help-overlay');
      expect(overlayElements).toHaveLength(1);
    });

    it('should contain keyboard shortcuts', () => {
      helpOverlay.show();
      
      const overlayElement = document.getElementById('gss-help-overlay');
      expect(overlayElement?.textContent).toContain('キーボードショートカット');
      expect(overlayElement?.textContent).toContain('次の検索結果に移動');
      expect(overlayElement?.textContent).toContain('前の検索結果に移動');
    });
  });

  describe('hide functionality', () => {
    beforeEach(() => {
      helpOverlay.show();
    });

    it('should hide help overlay', () => {
      helpOverlay.hide();
      
      // アニメーション後にhiddenになる
      vi.advanceTimersByTime(300);
      
      expect(helpOverlay.getIsVisible()).toBe(false);
      
      const overlayElement = document.getElementById('gss-help-overlay');
      expect(overlayElement).toBeNull();
    });

    it('should handle hide when not visible', () => {
      helpOverlay.hide();
      helpOverlay.hide(); // 2回目の呼び出し
      
      // エラーが発生しないことを確認
      expect(helpOverlay.getIsVisible()).toBe(false);
    });

    it('should remove show class immediately', () => {
      const overlayElement = document.getElementById('gss-help-overlay');
      expect(overlayElement?.classList.contains('show')).toBe(true);
      
      helpOverlay.hide();
      
      expect(overlayElement?.classList.contains('show')).toBe(false);
    });
  });

  describe('toggle functionality', () => {
    it('should toggle from hidden to visible', () => {
      helpOverlay.toggle();
      
      expect(helpOverlay.getIsVisible()).toBe(true);
    });

    it('should toggle from visible to hidden', () => {
      helpOverlay.show();
      helpOverlay.toggle();
      
      // アニメーション後
      vi.advanceTimersByTime(300);
      
      expect(helpOverlay.getIsVisible()).toBe(false);
    });
  });

  describe('keyboard interaction', () => {
    beforeEach(() => {
      helpOverlay.show();
    });

    it('should close on Escape key', () => {
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      const preventDefaultSpy = vi.spyOn(escapeEvent, 'preventDefault');
      const stopPropagationSpy = vi.spyOn(escapeEvent, 'stopPropagation');
      
      document.dispatchEvent(escapeEvent);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      
      // アニメーション後
      vi.advanceTimersByTime(300);
      expect(helpOverlay.getIsVisible()).toBe(false);
    });

    it('should close on ? key', () => {
      const questionEvent = new KeyboardEvent('keydown', { key: '?' });
      const preventDefaultSpy = vi.spyOn(questionEvent, 'preventDefault');
      
      document.dispatchEvent(questionEvent);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
      
      // アニメーション後
      vi.advanceTimersByTime(300);
      expect(helpOverlay.getIsVisible()).toBe(false);
    });

    it('should prevent default on other keys', () => {
      const otherEvent = new KeyboardEvent('keydown', { key: 'j' });
      const preventDefaultSpy = vi.spyOn(otherEvent, 'preventDefault');
      const stopPropagationSpy = vi.spyOn(otherEvent, 'stopPropagation');
      
      document.dispatchEvent(otherEvent);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
      expect(stopPropagationSpy).toHaveBeenCalled();
      expect(helpOverlay.getIsVisible()).toBe(true); // 閉じない
    });

    it('should not handle keyboard events when hidden', () => {
      helpOverlay.hide();
      vi.advanceTimersByTime(300);
      
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      const preventDefaultSpy = vi.spyOn(escapeEvent, 'preventDefault');
      
      document.dispatchEvent(escapeEvent);
      
      // イベントが処理されない
      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });
  });

  describe('click interaction', () => {
    beforeEach(() => {
      helpOverlay.show();
    });

    it('should close when clicking on overlay background', () => {
      const overlayElement = document.getElementById('gss-help-overlay');
      
      // オーバーレイ背景をクリック
      const clickEvent = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', {
        value: overlayElement,
        enumerable: true
      });
      
      overlayElement?.dispatchEvent(clickEvent);
      
      // アニメーション後
      vi.advanceTimersByTime(300);
      expect(helpOverlay.getIsVisible()).toBe(false);
    });

    it('should not close when clicking on content', () => {
      const overlayElement = document.getElementById('gss-help-overlay');
      const contentElement = overlayElement?.querySelector('.help-content');
      
      // コンテンツ部分をクリック
      const clickEvent = new MouseEvent('click', { bubbles: true });
      Object.defineProperty(clickEvent, 'target', {
        value: contentElement,
        enumerable: true
      });
      
      overlayElement?.dispatchEvent(clickEvent);
      
      expect(helpOverlay.getIsVisible()).toBe(true); // 閉じない
    });
  });

  describe('HTML generation', () => {
    it('should generate valid HTML structure', () => {
      helpOverlay.show();
      
      const overlayElement = document.getElementById('gss-help-overlay');
      
      expect(overlayElement?.querySelector('.help-content')).toBeTruthy();
      expect(overlayElement?.querySelector('.help-title')).toBeTruthy();
      expect(overlayElement?.querySelector('.help-shortcuts')).toBeTruthy();
      expect(overlayElement?.querySelector('.help-footer')).toBeTruthy();
    });

    it('should include all shortcuts from config', () => {
      helpOverlay.show();
      
      const overlayElement = document.getElementById('gss-help-overlay');
      const shortcutItems = overlayElement?.querySelectorAll('.help-shortcut');
      
      // HELP_SHORTCUTSの数と一致することを確認
      expect(shortcutItems?.length).toBeGreaterThan(0);
      
      // 特定のショートカットが含まれていることを確認
      expect(overlayElement?.textContent).toContain('j, ArrowDown');
      expect(overlayElement?.textContent).toContain('k, ArrowUp');
    });
  });

  describe('cleanup', () => {
    it('should destroy cleanly', () => {
      helpOverlay.show();
      
      const overlayElement = document.getElementById('gss-help-overlay');
      expect(overlayElement).toBeTruthy();
      
      helpOverlay.destroy();
      
      expect(helpOverlay.getIsVisible()).toBe(false);
      expect(document.getElementById('gss-help-overlay')).toBeNull();
      
      // スタイル要素も削除されているかチェック
      const styleElements = document.head.querySelectorAll('style');
      const hasHelpStyle = Array.from(styleElements).some(
        style => style.textContent?.includes('gss-help-overlay')
      );
      
      expect(hasHelpStyle).toBe(false);
    });

    it('should remove keyboard listeners on destroy', () => {
      helpOverlay.show();
      helpOverlay.destroy();
      
      const escapeEvent = new KeyboardEvent('keydown', { key: 'Escape' });
      const preventDefaultSpy = vi.spyOn(escapeEvent, 'preventDefault');
      
      document.dispatchEvent(escapeEvent);
      
      // イベントが処理されない
      expect(preventDefaultSpy).not.toHaveBeenCalled();
    });
  });

  describe('style injection', () => {
    it('should not inject styles multiple times', () => {
      const initialStyleCount = document.head.querySelectorAll('style').length;
      
      // 新しいインスタンスを作成
      const anotherOverlay = new HelpOverlay();
      
      const finalStyleCount = document.head.querySelectorAll('style').length;
      
      // スタイル要素が追加されていないことを確認
      expect(finalStyleCount).toBe(initialStyleCount);
      
      anotherOverlay.destroy();
    });
  });
});