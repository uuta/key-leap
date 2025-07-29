# Implementation Plan

- [ ] 1. Chrome拡張機能の基本構造とTypeScript環境のセットアップ
  - Chrome Extension Manifest V3のプロジェクト構造を作成
  - TypeScriptの設定ファイル（tsconfig.json）を作成
  - Viteビルド設定を作成し、TypeScriptコンパイルとバンドルを設定
  - 基本的なmanifest.jsonを作成（permissions、content_scripts設定を含む）
  - _Requirements: 4.1_

- [ ] 2. コア型定義とインターフェースの実装
- [ ] 2.1 基本的な型定義ファイルの作成
  - types/index.tsを作成し、SearchResult、KeyboardShortcut、ExtensionStateの型を定義
  - types/selectors.tsを作成し、DOM要素セレクタの型定義を実装
  - 型定義には厳格な型制約を適用し、安全なDOM操作を保証
  - _Requirements: 1.1, 1.2, 1.3_

- [ ] 2.2 キーボードショートカットの設定定義
  - config/shortcuts.tsを作成し、キーボードショートカットのマッピングを定義
  - 各ショートカットにアクション名と説明を含める
  - ヘルプ表示用のショートカット一覧データ構造を作成
  - _Requirements: 1.2, 1.3, 2.1, 2.2, 3.1_

- [ ] 3. DOM操作とセレクタ戦略の実装
- [ ] 3.1 セレクタユーティリティとDOM要素検索機能
  - utils/selectors.tsを作成し、複数の候補セレクタから要素を検索する関数を実装
  - フォールバック機能を含む堅牢な要素選択ロジックを作成
  - Google検索結果の動的構造に対応するセレクタパターンを定義
  - _Requirements: 1.1, 4.2_

- [ ] 3.2 検索結果要素の抽出とインデックス管理
  - utils/searchResults.tsを作成し、検索結果要素を抽出する関数を実装
  - 各検索結果のタイトル、URL、DOM要素を取得するロジック
  - 検索結果のインデックス管理と現在位置の追跡機能
  - _Requirements: 1.1, 1.5, 1.6_

- [ ] 4. MutationObserverによる動的DOM監視の実装
- [ ] 4.1 DOM変更監視クラスの作成
  - modules/DOMObserver.tsを作成し、MutationObserverをラップするクラスを実装
  - 検索結果コンテナの変更を効率的に監視する設定
  - 新しい検索結果が追加された際のコールバック処理
  - _Requirements: 4.2, 4.3_

- [ ] 4.2 動的コンテンツ対応のテスト実装
  - tests/DOMObserver.test.tsを作成し、DOM変更検知のテストを実装
  - 検索結果の動的追加・削除のシミュレーション
  - パフォーマンステストを含む（監視のオーバーヘッドが最小限であることを確認）
  - _Requirements: 4.1, 4.3_

- [ ] 5. キーボードイベントハンドリングの実装
- [ ] 5.1 キーボードハンドラクラスの作成
  - modules/KeyboardHandler.tsを作成し、キーボードイベントを処理するクラスを実装
  - キーイベントのリスニングとディスパッチ機能
  - 入力フィールドにフォーカスがある場合の無効化ロジック
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.1_

- [ ] 5.2 キーボードハンドラのテスト実装
  - tests/KeyboardHandler.test.tsを作成し、キーボードイベント処理のテストを実装
  - 各ショートカットキーの動作確認テスト
  - 入力フィールドでの無効化確認テスト
  - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 3.1_

- [ ] 6. ナビゲーション機能の実装
- [ ] 6.1 検索結果ナビゲーションコントローラの作成
  - modules/NavigationController.tsを作成し、検索結果間の移動を制御するクラスを実装
  - moveToNext()、moveToPrevious()、selectCurrent()メソッドの実装
  - 循環ナビゲーション（最後から最初、最初から最後への移動）の実装
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

- [ ] 6.2 視覚的フィードバック（ハイライト）の実装
  - modules/ResultHighlighter.tsを作成し、選択中の検索結果をハイライトするクラスを実装
  - CSSクラスの追加・削除によるハイライト表示
  - スクロール位置の自動調整（選択した要素が見える位置にスクロール）
  - _Requirements: 1.7_

- [ ] 6.3 ナビゲーション統合テストの実装
  - tests/navigation.integration.test.tsを作成し、ナビゲーション全体の統合テストを実装
  - J/K、矢印キーでの移動テスト
  - 循環ナビゲーションのテスト
  - Enterキーでのリンク開くシミュレーション
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7_

- [ ] 7. ページネーション機能の実装
- [ ] 7.1 ページネーションコントローラの作成
  - modules/PaginationController.tsを作成し、ページ遷移を制御するクラスを実装
  - navigateNext()、navigatePrevious()メソッドの実装
  - ページネーションリンクの検出と自動クリック機能
  - _Requirements: 2.1, 2.2, 2.3, 2.4_

- [ ] 7.2 ページ遷移後の再初期化処理
  - ページ遷移検出とコンテンツスクリプトの再初期化ロジック
  - 新しいページでの最初の検索結果への自動フォーカス
  - ページ遷移中の状態管理
  - _Requirements: 2.5_

- [ ] 8. ヘルプオーバーレイの実装
- [ ] 8.1 ヘルプ表示コンポーネントの作成
  - modules/HelpOverlay.tsを作成し、ショートカットヘルプを表示するクラスを実装
  - オーバーレイ要素の動的生成とDOM挿入
  - ショートカット一覧の表示（config/shortcuts.tsのデータを使用）
  - _Requirements: 3.1, 3.4_

- [ ] 8.2 ヘルプ表示の制御とスタイリング
  - show()、hide()、toggle()メソッドの実装
  - 半透明背景とモーダル表示のCSS実装
  - ヘルプ表示中の他のショートカット無効化
  - _Requirements: 3.2, 3.3_

- [ ] 9. コンテンツスクリプトの統合と初期化
- [ ] 9.1 メインコンテンツスクリプトの作成
  - content-script.tsを作成し、全モジュールを統合する初期化処理を実装
  - 各モジュールのインスタンス化と相互接続
  - 初期化タイミングの最適化（100ms以内の起動を保証）
  - _Requirements: 4.1_

- [ ] 9.2 エラーハンドリングとフォールバック処理
  - 全体的なエラーハンドリング戦略の実装
  - DOM要素が見つからない場合のグレースフルデグラデーション
  - コンソールへの適切なデバッグ情報出力
  - _Requirements: 4.2, 4.4_

- [ ] 10. ビルドとパッケージングの設定
- [ ] 10.1 Viteビルド設定の完成
  - vite.config.tsを更新し、Chrome拡張機能用の最適化設定を追加
  - 開発ビルドと本番ビルドの設定分離
  - ソースマップ生成とデバッグ設定
  - _Requirements: 4.1, 4.3_

- [ ] 10.2 拡張機能のパッケージング
  - ビルドスクリプトの作成（package.jsonのscripts更新）
  - Chrome Web Store提出用のzipファイル生成
  - 開発用の拡張機能リローダー設定
  - _Requirements: 4.1_

- [ ] 11. 統合テストとE2Eテストの実装
- [ ] 11.1 完全な機能統合テストの作成
  - tests/integration/fullFlow.test.tsを作成し、全機能の統合テストを実装
  - 検索結果ナビゲーション → ページ遷移 → ヘルプ表示の一連のフロー
  - 各機能の相互作用の確認
  - _Requirements: 1.1-1.7, 2.1-2.5, 3.1-3.4_

- [ ] 11.2 パフォーマンステストの実装
  - tests/performance/startup.test.tsを作成し、起動時間のテストを実装
  - 100ms以内の初期化完了を確認
  - メモリ使用量とCPU使用率の測定
  - _Requirements: 4.1, 4.3_