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

// ブラウザの「戻る」「進む」でページに戻ってきた時も初期化
window.addEventListener('pageshow', (event) => {
  // bfcache（Back-Forward Cache）から復元された場合
  if (event.persisted) {
    console.log('Page restored from cache, reinitializing...');
    stopApplication();
    startApplication();
  }
});

// URLの変更を監視（SPA的な遷移に対応）
let currentUrl = window.location.href;
const checkUrlChange = () => {
  if (currentUrl !== window.location.href) {
    currentUrl = window.location.href;
    console.log('URL changed, reinitializing...');
    stopApplication();
    setTimeout(() => {
      startApplication();
    }, 100); // DOM更新を待つため少し遅延
  }
};

// pushState/replaceStateのオーバーライド
const originalPushState = history.pushState;
const originalReplaceState = history.replaceState;

history.pushState = function(...args) {
  originalPushState.apply(history, args);
  checkUrlChange();
};

history.replaceState = function(...args) {
  originalReplaceState.apply(history, args);
  checkUrlChange();
};

// popstateイベント（戻る/進むボタン）
window.addEventListener('popstate', checkUrlChange);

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
