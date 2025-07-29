import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { KeyboardHandler } from '@/modules/KeyboardHandler.js';
import type { ShortcutAction } from '@/types/index.js';

describe('KeyboardHandler', () => {
  let keyboardHandler: KeyboardHandler;
  let mockCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    keyboardHandler = new KeyboardHandler();
    mockCallback = vi.fn();
    
    // DOM環境をクリア
    document.body.innerHTML = '';
  });

  afterEach(() => {
    keyboardHandler.destroy();
  });

  describe('initialization and cleanup', () => {
    it('should initialize with callback', () => {
      keyboardHandler.init(mockCallback);
      
      expect(keyboardHandler.getEnabled()).toBe(true);
    });

    it('should destroy cleanly', () => {
      keyboardHandler.init(mockCallback);
      keyboardHandler.destroy();
      
      // イベントが削除されているかテスト
      const event = new KeyboardEvent('keydown', { key: 'j' });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('enable/disable functionality', () => {
    beforeEach(() => {
      keyboardHandler.init(mockCallback);
    });

    it('should enable and disable shortcuts', () => {
      expect(keyboardHandler.getEnabled()).toBe(true);
      
      keyboardHandler.disable();
      expect(keyboardHandler.getEnabled()).toBe(false);
      
      keyboardHandler.enable();
      expect(keyboardHandler.getEnabled()).toBe(true);
    });

    it('should not execute actions when disabled', () => {
      keyboardHandler.disable();
      
      const event = new KeyboardEvent('keydown', { key: 'j' });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('keyboard event handling', () => {
    beforeEach(() => {
      keyboardHandler.init(mockCallback);
    });

    it('should handle moveNext action (j key)', () => {
      const event = new KeyboardEvent('keydown', { key: 'j' });
      document.dispatchEvent(event);
      
      expect(mockCallback).toHaveBeenCalledWith('moveNext');
    });

    it('should handle movePrevious action (k key)', () => {
      const event = new KeyboardEvent('keydown', { key: 'k' });
      document.dispatchEvent(event);
      
      expect(mockCallback).toHaveBeenCalledWith('movePrevious');
    });

    it('should handle arrow keys', () => {
      const downEvent = new KeyboardEvent('keydown', { key: 'ArrowDown' });
      const upEvent = new KeyboardEvent('keydown', { key: 'ArrowUp' });
      
      document.dispatchEvent(downEvent);
      expect(mockCallback).toHaveBeenCalledWith('moveNext');
      
      document.dispatchEvent(upEvent);
      expect(mockCallback).toHaveBeenCalledWith('movePrevious');
    });

    it('should handle Enter key for selectCurrent', () => {
      const event = new KeyboardEvent('keydown', { key: 'Enter' });
      document.dispatchEvent(event);
      
      expect(mockCallback).toHaveBeenCalledWith('selectCurrent');
    });

    it('should handle pagination keys', () => {
      const lEvent = new KeyboardEvent('keydown', { key: 'l' });
      const hEvent = new KeyboardEvent('keydown', { key: 'h' });
      
      document.dispatchEvent(lEvent);
      expect(mockCallback).toHaveBeenCalledWith('navigateNext');
      
      document.dispatchEvent(hEvent);
      expect(mockCallback).toHaveBeenCalledWith('navigatePrevious');
    });

    it('should handle help toggle (?)', () => {
      const event = new KeyboardEvent('keydown', { key: '?' });
      document.dispatchEvent(event);
      
      expect(mockCallback).toHaveBeenCalledWith('toggleHelp');
    });

    it('should ignore unknown keys', () => {
      const event = new KeyboardEvent('keydown', { key: 'x' });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('modifier key handling', () => {
    beforeEach(() => {
      keyboardHandler.init(mockCallback);
    });

    it('should ignore keys with Ctrl modifier', () => {
      const event = new KeyboardEvent('keydown', { 
        key: 'j', 
        ctrlKey: true 
      });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should ignore keys with Alt modifier', () => {
      const event = new KeyboardEvent('keydown', { 
        key: 'j', 
        altKey: true 
      });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should ignore keys with Meta modifier', () => {
      const event = new KeyboardEvent('keydown', { 
        key: 'j', 
        metaKey: true 
      });
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('input field detection', () => {
    beforeEach(() => {
      keyboardHandler.init(mockCallback);
    });

    it('should ignore keys when input field is focused', () => {
      const input = document.createElement('input');
      document.body.appendChild(input);
      input.focus();
      
      const event = new KeyboardEvent('keydown', { 
        key: 'j',
      });
      
      // inputからイベントを発火
      Object.defineProperty(event, 'target', {
        value: input,
        enumerable: true
      });
      
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should ignore keys when textarea is focused', () => {
      const textarea = document.createElement('textarea');
      document.body.appendChild(textarea);
      
      const event = new KeyboardEvent('keydown', { key: 'j' });
      Object.defineProperty(event, 'target', {
        value: textarea,
        enumerable: true
      });
      
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });

    it('should ignore keys when contenteditable is focused', () => {
      const div = document.createElement('div');
      div.setAttribute('contenteditable', 'true');
      document.body.appendChild(div);
      
      const event = new KeyboardEvent('keydown', { key: 'j' });
      Object.defineProperty(event, 'target', {
        value: div,
        enumerable: true
      });
      
      document.dispatchEvent(event);
      
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('utility methods', () => {
    it('should correctly identify handled keys', () => {
      expect(keyboardHandler.isKeyHandled('j')).toBe(true);
      expect(keyboardHandler.isKeyHandled('k')).toBe(true);
      expect(keyboardHandler.isKeyHandled('ArrowDown')).toBe(true);
      expect(keyboardHandler.isKeyHandled('Enter')).toBe(true);
      expect(keyboardHandler.isKeyHandled('?')).toBe(true);
      expect(keyboardHandler.isKeyHandled('x')).toBe(false);
    });

    it('should return shortcut config', () => {
      const config = keyboardHandler.getShortcutConfig();
      expect(config).toBeDefined();
      expect(config.moveNext).toBeDefined();
      expect(config.moveNext.keys).toContain('j');
    });
  });

  describe('error handling', () => {
    it('should handle callback errors gracefully', () => {
      const errorCallback = vi.fn().mockImplementation(() => {
        throw new Error('Callback error');
      });
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      keyboardHandler.init(errorCallback);
      
      const event = new KeyboardEvent('keydown', { key: 'j' });
      document.dispatchEvent(event);
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Error executing keyboard action moveNext:',
        expect.any(Error)
      );
      
      consoleSpy.mockRestore();
    });

    it('should warn when no callback is registered', () => {
      // コールバック登録前にアクションを実行しようとする
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      // プライベートメソッドを直接テスト
      (keyboardHandler as any).executeAction('moveNext');
      
      expect(consoleSpy).toHaveBeenCalledWith('No action callback registered');
      
      consoleSpy.mockRestore();
    });
  });
});