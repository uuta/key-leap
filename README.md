# Google Search Shortcuts

Google検索結果ページでキーボードショートカットを使用して効率的にナビゲーションできるChrome拡張機能です。

## 機能

- **J/K キー**: 検索結果間の移動（上下矢印キーも対応）
- **Enter キー**: 選択された検索結果を開く
- **H/L キー**: 前/次のページに移動
- **? キー**: ヘルプオーバーレイの表示/非表示

## インストール

### Chrome Web Store（リリース後）

Chrome Web Storeからインストール予定

### 開発版のインストール

1. このリポジトリをクローン
2. 依存関係をインストール: `npm install`
3. 拡張機能をビルド: `npm run build`
4. Chrome の拡張機能管理ページ（chrome://extensions/）を開く
5. 「デベロッパーモード」を有効にする
6. 「パッケージ化されていない拡張機能を読み込む」をクリック
7. `dist` フォルダを選択

## 開発

### 必要な環境

- Node.js 18+
- npm 9+

### 開発用コマンド

```bash
# 依存関係のインストール
npm install

# 開発ビルド（ウォッチモード）
npm run dev

# 本番ビルド
npm run build

# テスト実行
npm run test

# テスト（UIモード）
npm run test:ui

# 拡張機能のパッケージング（zip作成）
npm run package
```

### プロジェクト構造

```
src/
├── types/           # 型定義
├── config/          # 設定ファイル
├── utils/           # ユーティリティ関数
├── modules/         # 機能モジュール
└── content-script.ts # メインエントリーポイント

tests/
├── unit/            # ユニットテスト
├── integration/     # 統合テスト
└── performance/     # パフォーマンステスト
```

## ライセンス

MIT License

## 貢献

プルリクエストやイシューの報告を歓迎します。

## バージョン履歴

### v1.0.0
- 初回リリース
- 基本的なナビゲーション機能
- ページネーション機能
- ヘルプオーバーレイ