import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { PaginationController } from '@/modules/PaginationController.js';

// selectors utility のモック
vi.mock('@/utils/selectors.js', () => ({
  findGoogleElement: vi.fn(),
}));

import { findGoogleElement } from '@/utils/selectors.js';

// タイマーをモック
vi.useFakeTimers();

describe('PaginationController', () => {
  let paginationController: PaginationController;
  let mockCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    paginationController = new PaginationController();
    mockCallback = vi.fn();
    paginationController.setPageTransitionCallback(mockCallback);

    // location.href をモック
    Object.defineProperty(window, 'location', {
      value: {
        href: 'https://www.google.com/search?q=test',
        search: '?q=test',
      },
      writable: true,
    });

    // document.readyState をモック
    Object.defineProperty(document, 'readyState', {
      value: 'complete',
      writable: true,
    });
  });

  afterEach(() => {
    paginationController.destroy();
    vi.clearAllMocks();
    vi.clearAllTimers();
  });

  describe('pagination link detection', () => {
    it('should find next page link', () => {
      const nextLink = document.createElement('a');
      nextLink.href = 'https://www.google.com/search?q=test&start=10';
      vi.mocked(findGoogleElement).mockReturnValue(nextLink);

      paginationController.navigateNext();

      expect(findGoogleElement).toHaveBeenCalledWith('paginationNext');
    });

    it('should find previous page link', () => {
      const prevLink = document.createElement('a');
      prevLink.href = 'https://www.google.com/search?q=test&start=0';
      vi.mocked(findGoogleElement).mockReturnValue(prevLink);

      paginationController.navigatePrevious();

      expect(findGoogleElement).toHaveBeenCalledWith('paginationPrev');
    });

    it('should handle missing pagination links', () => {
      vi.mocked(findGoogleElement).mockReturnValue(null);

      const consoleSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(consoleSpy).toHaveBeenCalledWith('No next page link found');
      consoleSpy.mockRestore();
    });

    it('should find link within container element', () => {
      const container = document.createElement('div');
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      container.appendChild(link);

      vi.mocked(findGoogleElement).mockReturnValue(container);

      const clickSpy = vi.spyOn(link, 'click').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });

  describe('link disability detection', () => {
    it('should detect disabled link by missing href', () => {
      const disabledLink = document.createElement('a');
      // href なし
      vi.mocked(findGoogleElement).mockReturnValue(disabledLink);

      const consoleSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(consoleSpy).toHaveBeenCalledWith('next page link is disabled');
      consoleSpy.mockRestore();
    });

    it('should detect disabled link by same href', () => {
      const disabledLink = document.createElement('a');
      disabledLink.href = window.location.href;
      vi.mocked(findGoogleElement).mockReturnValue(disabledLink);

      const consoleSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(consoleSpy).toHaveBeenCalledWith('next page link is disabled');
      consoleSpy.mockRestore();
    });

    it('should detect disabled link by aria-disabled', () => {
      const disabledLink = document.createElement('a');
      disabledLink.href = 'https://www.google.com/search?q=test&start=10';
      disabledLink.setAttribute('aria-disabled', 'true');
      vi.mocked(findGoogleElement).mockReturnValue(disabledLink);

      const consoleSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(consoleSpy).toHaveBeenCalledWith('next page link is disabled');
      consoleSpy.mockRestore();
    });

    it('should detect disabled link by CSS class', () => {
      const disabledLink = document.createElement('a');
      disabledLink.href = 'https://www.google.com/search?q=test&start=10';
      disabledLink.classList.add('disabled');
      vi.mocked(findGoogleElement).mockReturnValue(disabledLink);

      const consoleSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

      paginationController.navigateNext();

      expect(consoleSpy).toHaveBeenCalledWith('next page link is disabled');
      consoleSpy.mockRestore();
    });
  });

  describe('page transition', () => {
    it('should perform page transition', () => {
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      const clickSpy = vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();

      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    it('should prevent concurrent transitions', () => {
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      const clickSpy = vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();
      paginationController.navigateNext(); // 2回目の呼び出し

      expect(clickSpy).toHaveBeenCalledOnce(); // 1回だけ呼ばれる
      clickSpy.mockRestore();
    });

    it('should call transition callback after completion', () => {
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      const clickSpy = vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();

      // タイマーを進める（コールバック実行まで）
      vi.advanceTimersByTime(300);

      expect(mockCallback).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    it('should handle transition timeout', () => {
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      const clickSpy = vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

      paginationController.navigateNext();

      // タイムアウトまでタイマーを進める
      vi.advanceTimersByTime(5000);

      expect(consoleSpy).toHaveBeenCalledWith('Page transition timeout, forcing completion');
      expect(mockCallback).toHaveBeenCalled();
      
      clickSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe('page detection', () => {
    it('should detect first page', () => {
      // 前のページリンクがない場合
      vi.mocked(findGoogleElement).mockReturnValue(null);

      expect(paginationController.isFirstPage()).toBe(true);
    });

    it('should detect not first page', () => {
      const prevLink = document.createElement('a');
      prevLink.href = 'https://www.google.com/search?q=test';
      vi.mocked(findGoogleElement).mockReturnValue(prevLink);

      expect(paginationController.isFirstPage()).toBe(false);
    });

    it('should detect last page', () => {
      // 次のページリンクがない場合
      vi.mocked(findGoogleElement).mockReturnValue(null);

      expect(paginationController.isLastPage()).toBe(true);
    });

    it('should detect not last page', () => {
      const nextLink = document.createElement('a');
      nextLink.href = 'https://www.google.com/search?q=test&start=10';
      vi.mocked(findGoogleElement).mockReturnValue(nextLink);

      expect(paginationController.isLastPage()).toBe(false);
    });
  });

  describe('page number detection', () => {
    it('should get page number from URL start parameter', () => {
      Object.defineProperty(window, 'location', {
        value: {
          href: 'https://www.google.com/search?q=test&start=20',
          search: '?q=test&start=20',
        },
        writable: true,
      });

      expect(paginationController.getCurrentPageNumber()).toBe(3); // start=20 は3ページ目
    });

    it('should return 1 for first page (no start parameter)', () => {
      Object.defineProperty(window, 'location', {
        value: {
          href: 'https://www.google.com/search?q=test',
          search: '?q=test',
        },
        writable: true,
      });

      expect(paginationController.getCurrentPageNumber()).toBe(1);
    });
  });

  describe('pagination info', () => {
    it('should return comprehensive pagination info', () => {
      // モックの設定
      Object.defineProperty(window, 'location', {
        value: {
          href: 'https://www.google.com/search?q=test&start=10',
          search: '?q=test&start=10',
        },
        writable: true,
      });

      // 前後のリンクが存在する状態をモック
      vi.mocked(findGoogleElement).mockImplementation((type) => {
        const link = document.createElement('a');
        if (type === 'paginationNext') {
          link.href = 'https://www.google.com/search?q=test&start=20';
        } else {
          link.href = 'https://www.google.com/search?q=test';
        }
        return link;
      });

      const info = paginationController.getPaginationInfo();

      expect(info).toEqual({
        currentPage: 2,
        isFirstPage: false,
        isLastPage: false,
        canGoNext: true,
        canGoPrevious: true,
        isTransitioning: false,
      });
    });
  });

  describe('state management', () => {
    it('should track transition state', () => {
      expect(paginationController.getIsTransitioning()).toBe(false);

      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();

      expect(paginationController.getIsTransitioning()).toBe(true);

      // 遷移完了まで待つ
      vi.advanceTimersByTime(300);

      expect(paginationController.getIsTransitioning()).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should destroy cleanly', () => {
      paginationController.setPageTransitionCallback(mockCallback);
      paginationController.destroy();

      expect(paginationController.getIsTransitioning()).toBe(false);
      
      // コールバックがクリアされているかテスト（内部的なので直接はテストできない）
      // 代わりに遷移が実行されないことをテスト
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();
      vi.advanceTimersByTime(300);

      // destroy後なのでコールバックは呼ばれない
      expect(mockCallback).not.toHaveBeenCalled();
    });
  });

  describe('callback error handling', () => {
    it('should handle callback errors gracefully', () => {
      const errorCallback = vi.fn().mockImplementation(() => {
        throw new Error('Callback error');
      });
      
      paginationController.setPageTransitionCallback(errorCallback);
      
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      const link = document.createElement('a');
      link.href = 'https://www.google.com/search?q=test&start=10';
      vi.spyOn(link, 'click').mockImplementation(() => {});
      
      vi.mocked(findGoogleElement).mockReturnValue(link);

      paginationController.navigateNext();
      vi.advanceTimersByTime(300);

      expect(consoleSpy).toHaveBeenCalledWith('Error in page transition callback:', expect.any(Error));
      
      consoleSpy.mockRestore();
    });
  });
});