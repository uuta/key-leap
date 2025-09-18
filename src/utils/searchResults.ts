import { findGoogleElements, findElementBySelectors } from '@/utils/selectors.js';
import type { SearchResult } from '@/types/index.js';
import { GOOGLE_SELECTORS } from '@/types/selectors.js';

/**
 * 検索結果要素から SearchResult オブジェクトを作成
 */
function createSearchResult(element: HTMLElement, index: number): SearchResult | null {
  // タイトル要素を検索
  const titleElement = findElementBySelectors(GOOGLE_SELECTORS.resultTitle, element);
  const title = titleElement?.textContent?.trim() || '';

  // リンク要素を検索
  const linkElement = findElementBySelectors(GOOGLE_SELECTORS.resultLink, element);
  const url = linkElement?.getAttribute('href') || '';

  // タイトルとURLが取得できない場合は無効な結果とみなす
  if (!title || !url || url.startsWith('javascript:')) {
    return null;
  }

  return {
    element,
    title,
    url,
    index,
  };
}

/**
 * 現在のページから全ての検索結果を抽出
 */
export function extractSearchResults(): SearchResult[] {
  const resultElements = findGoogleElements('searchResults');
  const searchResults: SearchResult[] = [];

  resultElements.forEach((element, index) => {
    const result = createSearchResult(element, index);
    if (result) {
      searchResults.push(result);
    }
  });

  return searchResults;
}

/**
 * 特定のインデックスの検索結果を取得
 */
export function getSearchResultByIndex(
  results: SearchResult[],
  index: number
): SearchResult | null {
  return results[index] ?? null;
}

/**
 * 検索結果の総数を取得
 */
export function getSearchResultsCount(): number {
  return findGoogleElements('searchResults').length;
}

/**
 * 検索結果要素が有効かどうかをチェック
 */
export function isValidSearchResult(element: HTMLElement): boolean {
  // 要素がDOMに存在するかチェック
  if (!document.contains(element)) {
    return false;
  }

  // 表示されているかチェック（display: none等でないか）
  const style = window.getComputedStyle(element);
  if (style.display === 'none' || style.visibility === 'hidden') {
    return false;
  }

  // 最小限の高さがあるかチェック（隠れた要素でないか）
  if (element.offsetHeight < 10) {
    return false;
  }

  return true;
}

/**
 * 現在表示されている有効な検索結果のみをフィルタリング
 */
export function getValidSearchResults(results: SearchResult[]): SearchResult[] {
  return results.filter((result) => isValidSearchResult(result.element));
}

/**
 * 検索結果のリンクを取得（クリック用）
 */
export function getSearchResultLink(result: SearchResult): HTMLAnchorElement | null {
  return findElementBySelectors(
    GOOGLE_SELECTORS.resultLink,
    result.element
  ) as HTMLAnchorElement | null;
}

