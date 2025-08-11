/**
 * Google検索結果ページのセレクター定義
 */
export const GOOGLE_SELECTORS = {
  // 検索結果
  searchResults: '[data-hveid] > div > div:has(a[jsname="UWckNb"])',
  searchResultsAlternative: '.g:has(a[jsname="UWckNb"])',
  searchResultLink: 'a[jsname="UWckNb"]',

  // 株価情報
  stockTicker: 'g-scrolling-carousel[jscontroller][jsdata][jsaction]',
  stockTickerItem: 'a[data-ved]',

  // ページネーション
  pagination: '#botstuff',
  paginationLinks: 'a.fl',
  nextPageLink: '#pnnext',
  prevPageLink: '#pnprev',

  // 検索フォーム
  searchInput: 'input[name="q"]',
  searchButton: 'button[type="submit"]',

  // その他の要素
  topStories: 'g-section-with-header',
  featuredSnippet: '.xpdopen',
  knowledgePanel: '.kp-wholepage',
  relatedSearches: '.k8XOCe',
};
