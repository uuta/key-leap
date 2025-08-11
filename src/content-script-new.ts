/**
 * Chrome拡張機能のコンテンツスクリプト
 * エントリーポイント
 */

import { startApplication, stopApplication } from './bootstrap/Application';

// ページ読み込み完了時に初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApplication);
} else {
  startApplication();
}

// ページ遷移時の処理
window.addEventListener('beforeunload', stopApplication);

// Chrome拡張のメッセージ処理（オプション）
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'enable':
      startApplication();
      sendResponse({ status: 'enabled' });
      break;
    case 'disable':
      stopApplication();
      sendResponse({ status: 'disabled' });
      break;
    default:
      sendResponse({ status: 'unknown action' });
  }
  return true;
});
