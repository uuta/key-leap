import type { KeyboardShortcut, ShortcutAction } from '@/types/index.js';

export const SHORTCUT_KEYS = {
  MOVE_NEXT: ['j', 'ArrowDown'],
  MOVE_PREVIOUS: ['k', 'ArrowUp'], 
  SELECT_CURRENT: ['Enter'],
  NAVIGATE_NEXT: ['l'],
  NAVIGATE_PREVIOUS: ['h'],
  TOGGLE_HELP: ['?'],
} as const;

export type ShortcutConfig = {
  [K in ShortcutAction]: {
    keys: string[];
    description: string;
  };
};

export const SHORTCUTS_CONFIG: ShortcutConfig = {
  moveNext: {
    keys: [...SHORTCUT_KEYS.MOVE_NEXT],
    description: '次の検索結果に移動',
  },
  movePrevious: {
    keys: [...SHORTCUT_KEYS.MOVE_PREVIOUS],
    description: '前の検索結果に移動',
  },
  selectCurrent: {
    keys: [...SHORTCUT_KEYS.SELECT_CURRENT],
    description: '選択された検索結果を開く',
  },
  navigateNext: {
    keys: [...SHORTCUT_KEYS.NAVIGATE_NEXT],
    description: '次のページに移動',
  },
  navigatePrevious: {
    keys: [...SHORTCUT_KEYS.NAVIGATE_PREVIOUS],
    description: '前のページに移動',
  },
  toggleHelp: {
    keys: [...SHORTCUT_KEYS.TOGGLE_HELP],
    description: 'ヘルプを表示/非表示',
  },
};

// ヘルプ表示用のショートカット一覧
export const HELP_SHORTCUTS = Object.entries(SHORTCUTS_CONFIG).map(
  ([action, config]) => ({
    keys: config.keys.join(', '),
    description: config.description,
    action: action as ShortcutAction,
  })
);