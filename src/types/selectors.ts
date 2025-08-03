import type { Selectors } from './index.js';

// Google検索結果のDOM構造に対応するセレクタ
// 複数の候補を用意してフォールバック対応
export const GOOGLE_SELECTORS: Selectors = {
  // 検索結果のメインコンテナ（複数の候補セレクタ）
  searchResults: [
    '.MjjYud',                                     // 検索結果全体のコンテナ（最新）
    '.wHYlTd.Ww4FFb',                             // 検索結果の別パターン
    '.g:not(.kp-wholepage):not(.kp-header)',      // 通常の検索結果（旧）
    '[data-async-context] .g',                     // 非同期コンテキスト内の検索結果
    '.tF2opi',                                     // 新しいレイアウト
    '[data-sokoban-container] .g',                 // コンテナ内の検索結果
  ],

  // 検索結果のタイトル要素
  resultTitle: [
    'h3',
    '.LC20lb', 
    '.DKV0Md',
    'a h3',
  ],

  // 検索結果のリンク要素
  resultLink: [
    'a[href]:not([role])',
    '.yuRUbf a',
    '.kCrYT a',
    'h3 > a',
  ],

  // 次のページへのリンク
  paginationNext: [
    'a[aria-label*="次"]',
    'a#pnnext',
    '.AaVjTc a[aria-label*="Next"]',
    'a[aria-label*="Page"]',
  ],

  // 前のページへのリンク  
  paginationPrev: [
    'a[aria-label*="前"]',
    'a#pnprev', 
    '.AaVjTc a[aria-label*="Previous"]',
    'a[aria-label*="Page"]',
  ],

  // 検索結果全体のコンテナ
  searchContainer: '#search',
};

export type SelectorType = keyof Selectors;