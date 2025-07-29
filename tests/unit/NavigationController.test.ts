import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NavigationController, ResultHighlighter } from '@/modules/NavigationController.js';

// searchResults utility のモック
vi.mock('@/utils/searchResults.js', () => ({
  extractSearchResults: vi.fn(),
  getSearchResultByIndex: vi.fn(),
  getSearchResultLink: vi.fn(),
}));

// selectors utility のモック
vi.mock('@/utils/selectors.js', () => ({
  scrollElementIntoView: vi.fn(),
}));

import { extractSearchResults, getSearchResultByIndex, getSearchResultLink } from '@/utils/searchResults.js';
import { scrollElementIntoView } from '@/utils/selectors.js';

describe('NavigationController', () => {
  let navigationController: NavigationController;
  let highlighter: ResultHighlighter;
  let mockResults: any[];

  beforeEach(() => {
    highlighter = new ResultHighlighter();
    navigationController = new NavigationController(highlighter);
    
    // モック検索結果を作成
    mockResults = [
      { element: document.createElement('div'), title: 'Result 1', url: 'http://example1.com', index: 0 },
      { element: document.createElement('div'), title: 'Result 2', url: 'http://example2.com', index: 1 },
      { element: document.createElement('div'), title: 'Result 3', url: 'http://example3.com', index: 2 },
    ];

    // モック関数の設定
    vi.mocked(extractSearchResults).mockReturnValue(mockResults);
    vi.mocked(getSearchResultByIndex).mockImplementation((results, index) => results[index] || null);
    vi.mocked(getSearchResultLink).mockImplementation((result) => {
      const link = document.createElement('a');
      link.href = result.url;
      return link;
    });
  });

  describe('initialization and refresh', () => {
    it('should refresh search results', () => {
      navigationController.refreshSearchResults();
      
      expect(extractSearchResults).toHaveBeenCalled();
      
      const state = navigationController.getState();
      expect(state.totalResults).toBe(3);
      expect(state.currentIndex).toBe(-1);
    });

    it('should adjust current index when results change', () => {
      navigationController.refreshSearchResults();
      navigationController.moveTo(2); // 最後の要素に移動
      
      // 結果を減らす
      const reducedResults = mockResults.slice(0, 2);
      vi.mocked(extractSearchResults).mockReturnValue(reducedResults);
      
      navigationController.refreshSearchResults();
      
      const state = navigationController.getState();
      expect(state.totalResults).toBe(2);
      expect(state.currentIndex).toBe(1); // 調整された
    });
  });

  describe('navigation', () => {
    beforeEach(() => {
      navigationController.refreshSearchResults();
    });

    it('should move to next result', () => {
      navigationController.moveToNext();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(0);
    });

    it('should move to previous result', () => {
      navigationController.moveTo(1);
      navigationController.moveToPrevious();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(0);
    });

    it('should implement circular navigation - next', () => {
      navigationController.moveTo(2); // 最後の要素
      navigationController.moveToNext(); // 最初に戻る
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(0);
    });

    it('should implement circular navigation - previous', () => {
      navigationController.moveTo(0); // 最初の要素
      navigationController.moveToPrevious(); // 最後に移動
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(2);
    });

    it('should not move when disabled', () => {
      navigationController.disable();
      navigationController.moveToNext();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(-1);
    });

    it('should not move when no results', () => {
      vi.mocked(extractSearchResults).mockReturnValue([]);
      navigationController.refreshSearchResults();
      
      navigationController.moveToNext();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(-1);
    });
  });

  describe('moveTo', () => {
    beforeEach(() => {
      navigationController.refreshSearchResults();
    });

    it('should move to specific index', () => {
      navigationController.moveTo(1);
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(1);
      expect(scrollElementIntoView).toHaveBeenCalledWith(mockResults[1].element);
    });

    it('should handle invalid indices', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      navigationController.moveTo(-1);
      navigationController.moveTo(10);
      
      expect(consoleSpy).toHaveBeenCalledTimes(2);
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(-1);
      
      consoleSpy.mockRestore();
    });
  });

  describe('selectCurrent', () => {
    beforeEach(() => {
      navigationController.refreshSearchResults();
      navigationController.moveTo(0);
    });

    it('should select current result', () => {
      const link = document.createElement('a');
      link.click = vi.fn();
      vi.mocked(getSearchResultLink).mockReturnValue(link);
      
      navigationController.selectCurrent();
      
      expect(link.click).toHaveBeenCalled();
    });

    it('should not select when no current result', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      navigationController.moveTo(-1);
      navigationController.selectCurrent();
      
      expect(consoleSpy).toHaveBeenCalledWith('No current result to select');
      consoleSpy.mockRestore();
    });

    it('should not select when disabled', () => {
      navigationController.disable();
      navigationController.selectCurrent();
      
      // click が呼ばれないことを確認
      expect(getSearchResultLink).not.toHaveBeenCalled();
    });
  });

  describe('state management', () => {
    it('should enable and disable navigation', () => {
      expect(navigationController.getState().isEnabled).toBe(true);
      
      navigationController.disable();
      expect(navigationController.getState().isEnabled).toBe(false);
      
      navigationController.enable();
      expect(navigationController.getState().isEnabled).toBe(true);
    });

    it('should move to first result', () => {
      navigationController.refreshSearchResults();
      navigationController.moveTo(2);
      
      navigationController.moveToFirst();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(0);
    });

    it('should not move to first when no results', () => {
      vi.mocked(extractSearchResults).mockReturnValue([]);
      navigationController.refreshSearchResults();
      
      navigationController.moveToFirst();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(-1);
    });
  });

  describe('getCurrentResult', () => {
    beforeEach(() => {
      navigationController.refreshSearchResults();
    });

    it('should return current result', () => {
      navigationController.moveTo(1);
      
      const currentResult = navigationController.getCurrentResult();
      expect(currentResult).toBe(mockResults[1]);
    });

    it('should return null when no current result', () => {
      const currentResult = navigationController.getCurrentResult();
      expect(currentResult).toBeNull();
    });
  });

  describe('cleanup', () => {
    it('should destroy cleanly', () => {
      navigationController.refreshSearchResults();
      navigationController.moveTo(1);
      
      navigationController.destroy();
      
      const state = navigationController.getState();
      expect(state.currentIndex).toBe(-1);
      expect(state.totalResults).toBe(0);
      expect(state.isEnabled).toBe(false);
    });
  });
});

describe('ResultHighlighter', () => {
  let highlighter: ResultHighlighter;
  let element: HTMLElement;

  beforeEach(() => {
    highlighter = new ResultHighlighter();
    element = document.createElement('div');
    document.body.appendChild(element);
  });

  afterEach(() => {
    highlighter.destroy();
    document.body.innerHTML = '';
  });

  it('should highlight element', () => {
    highlighter.highlight(element);
    
    expect(element.classList.contains('gss-highlighted')).toBe(true);
  });

  it('should clear highlight', () => {
    highlighter.highlight(element);
    highlighter.clearHighlight();
    
    expect(element.classList.contains('gss-highlighted')).toBe(false);
  });

  it('should clear previous highlight when highlighting new element', () => {
    const element2 = document.createElement('div');
    document.body.appendChild(element2);
    
    highlighter.highlight(element);
    highlighter.highlight(element2);
    
    expect(element.classList.contains('gss-highlighted')).toBe(false);
    expect(element2.classList.contains('gss-highlighted')).toBe(true);
  });

  it('should inject styles', () => {
    // スタイル要素が作成されているかチェック
    const styleElements = document.querySelectorAll('style');
    const hasHighlightStyle = Array.from(styleElements).some(
      style => style.textContent?.includes('gss-highlighted')
    );
    
    expect(hasHighlightStyle).toBe(true);
  });

  it('should destroy cleanly', () => {
    highlighter.highlight(element);
    highlighter.destroy();
    
    expect(element.classList.contains('gss-highlighted')).toBe(false);
    
    // スタイル要素が削除されているかチェック
    const styleElements = document.querySelectorAll('style');
    const hasHighlightStyle = Array.from(styleElements).some(
      style => style.textContent?.includes('gss-highlighted')
    );
    
    expect(hasHighlightStyle).toBe(false);
  });
});