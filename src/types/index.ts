export type SearchResult = {
  element: HTMLElement;
  title: string;
  url: string;
  index: number;
};

export type KeyboardShortcut = {
  key: string;
  modifiers?: string[];
  action: () => void;
  description: string;
};

export type ExtensionState = {
  currentIndex: number;
  totalResults: number;
  isHelpVisible: boolean;
  isEnabled: boolean;
};

export type Selectors = {
  searchResults: string[];
  resultTitle: string[];
  resultLink: string[];
  paginationNext: string[];
  paginationPrev: string[];
  searchContainer: string;
};

export type ShortcutAction = 
  | 'moveNext'
  | 'movePrevious'
  | 'selectCurrent'
  | 'navigateNext'
  | 'navigatePrevious'
  | 'toggleHelp';

export type NavigationDirection = 'next' | 'previous';