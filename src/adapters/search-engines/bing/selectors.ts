/**
 * Bing search result page selector definitions
 */
export const BING_SELECTORS = {
  // Search results
  searchResults: '.b_algo',
  searchResultLink: 'h2 a',

  // Alternative selectors for different result types
  videoResults: '.b_vidans',
  newsResults: '.b_news',

  // Pagination
  paginationContainer: '.b_pag',
  paginationLinks: '.b_pag a.sb_bp',
  nextPageLink: 'a.sb_pagN',
  prevPageLink: 'a.sb_pagP',

  // Search form
  searchInput: '#sb_form_q',
  searchButton: '#sb_form_go',

  // Other elements
  sidePanel: '.b_ans',
  relatedSearches: '.b_rs',
  searchFilters: '.b_scopebar',

  // Result container
  mainResults: '#b_results',
};
