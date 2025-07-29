import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { DOMObserver } from '@/modules/DOMObserver.js';

// MutationObserverをモック
const mockObserve = vi.fn();
const mockDisconnect = vi.fn();
const mockMutationObserver = vi.fn().mockImplementation((callback) => ({
  observe: mockObserve,
  disconnect: mockDisconnect,
}));

// グローバルにMutationObserverをモック
global.MutationObserver = mockMutationObserver;

describe('DOMObserver', () => {
  let domObserver: DOMObserver;

  beforeEach(() => {
    domObserver = new DOMObserver();
    
    // 基本的なGoogle検索結果のDOM構造を作成
    document.body.innerHTML = `
      <div id="search">
        <div class="g">
          <h3>Search Result 1</h3>
        </div>
        <div class="g">
          <h3>Search Result 2</h3>
        </div>
      </div>
    `;

    // モック関数をリセット
    vi.clearAllMocks();
  });

  afterEach(() => {
    domObserver.destroy();
  });

  describe('observe', () => {
    it('should start observing DOM changes', () => {
      domObserver.observe();
      
      expect(mockMutationObserver).toHaveBeenCalledOnce();
      expect(mockObserve).toHaveBeenCalledWith(
        document.getElementById('search'),
        {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'style'],
        }
      );
    });

    it('should not start observing if already observing', () => {
      domObserver.observe();
      domObserver.observe(); // 2回目の呼び出し
      
      expect(mockMutationObserver).toHaveBeenCalledOnce();
    });

    it('should handle case when search container is not found', () => {
      document.body.innerHTML = ''; // 検索コンテナを削除
      
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      domObserver.observe();
      
      expect(consoleSpy).toHaveBeenCalledWith('Search container not found, cannot observe DOM changes');
      expect(mockMutationObserver).not.toHaveBeenCalled();
      
      consoleSpy.mockRestore();
    });
  });

  describe('disconnect', () => {
    it('should stop observing DOM changes', () => {
      domObserver.observe();
      domObserver.disconnect();
      
      expect(mockDisconnect).toHaveBeenCalledOnce();
    });

    it('should handle disconnect when not observing', () => {
      domObserver.disconnect(); // 監視開始前にdisconnect
      
      expect(mockDisconnect).not.toHaveBeenCalled();
    });
  });

  describe('callback management', () => {
    it('should add and remove callbacks', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      
      domObserver.addCallback(callback1);
      domObserver.addCallback(callback2);
      
      // プライベートメソッドをテストするため、any型でキャスト
      (domObserver as any).notifyCallbacks();
      
      expect(callback1).toHaveBeenCalledOnce();
      expect(callback2).toHaveBeenCalledOnce();
      
      domObserver.removeCallback(callback1);
      (domObserver as any).notifyCallbacks();
      
      expect(callback1).toHaveBeenCalledOnce(); // 削除後は呼ばれない
      expect(callback2).toHaveBeenCalledTimes(2);
    });

    it('should clear all callbacks', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();
      
      domObserver.addCallback(callback1);
      domObserver.addCallback(callback2);
      domObserver.clearCallbacks();
      
      (domObserver as any).notifyCallbacks();
      
      expect(callback1).not.toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
    });

    it('should handle callback errors gracefully', () => {
      const errorCallback = vi.fn().mockImplementation(() => {
        throw new Error('Callback error');
      });
      const normalCallback = vi.fn();
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      domObserver.addCallback(errorCallback);
      domObserver.addCallback(normalCallback);
      
      (domObserver as any).notifyCallbacks();
      
      expect(consoleSpy).toHaveBeenCalledWith('Error in DOM change callback:', expect.any(Error));
      expect(normalCallback).toHaveBeenCalledOnce(); // エラーがあっても他のコールバックは実行される
      
      consoleSpy.mockRestore();
    });
  });

  describe('state methods', () => {
    it('should correctly report observing state', () => {
      expect(domObserver.isObserving()).toBe(false);
      
      domObserver.observe();
      expect(domObserver.isObserving()).toBe(true);
      
      domObserver.disconnect();
      expect(domObserver.isObserving()).toBe(false);
    });
  });

  describe('destroy', () => {
    it('should clean up all resources', () => {
      const callback = vi.fn();
      domObserver.addCallback(callback);
      domObserver.observe();
      
      domObserver.destroy();
      
      expect(mockDisconnect).toHaveBeenCalledOnce();
      expect(domObserver.isObserving()).toBe(false);
      
      // コールバックがクリアされているかテスト
      (domObserver as any).notifyCallbacks();
      expect(callback).not.toHaveBeenCalled();
    });
  });
});