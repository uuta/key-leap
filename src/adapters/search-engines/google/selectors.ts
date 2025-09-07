/**
 * Google検索結果ページのセレクター定義
 */
// GoogleのDOMは頻繁に変化するため、セレクタは保守性を意識して
// できるだけロバストに定義する。
// - オーガニック検索結果は `.tF2Cxc` / `.Ww4FFb` / `.g` のいずれかの
//   コンテナに `a[jsname="UWckNb"]` を含むことが多い。
// - 横スクロールのカルーセル（例: Short videos）は `g-scrolling-carousel`
//   を含むため、検索結果抽出から除外する。
const LINK = 'a[jsname="UWckNb"]';
const EXCLUDE_CAROUSEL = ':not(:has(g-scrolling-carousel))';

export const GOOGLE_SELECTORS = {
  // 検索結果（候補をカンマで結合し、カルーセルを除外）
  searchResults: [
    `.tF2Cxc:has(${LINK})${EXCLUDE_CAROUSEL}`,
    `.Ww4FFb:has(${LINK})${EXCLUDE_CAROUSEL}`,
  ].join(', '),
  // フォールバック（古い/別レイアウト）
  searchResultsAlternative: `.g:has(${LINK})${EXCLUDE_CAROUSEL}`,
  searchResultLink: LINK,

  // 株価情報
  // Short videos 等のカルーセルと衝突しないように Google Finance 関連のリンクが
  // 含まれるカルーセルのみに限定する。
  stockTicker: 'g-scrolling-carousel:has(a[href*="/finance"])',
  stockTickerItem: 'a[href*="/finance"]',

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
