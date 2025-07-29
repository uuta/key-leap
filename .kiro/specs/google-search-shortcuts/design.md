# Technical Design

## Overview
Google検索結果ページでキーボードショートカットを提供するChrome拡張機能の技術設計書です。本拡張機能は、Manifest V3仕様に準拠し、コンテンツスクリプトを使用してGoogle検索結果のDOM操作を行い、ユーザーがマウスを使わずに効率的にナビゲーションできるようにします。

## Requirements Mapping

### Design Component Traceability
各設計コンポーネントが対応する要件：
- **Content Script (keyboard handler)** → REQ-1: 検索結果のナビゲーション（J/K、矢印キーでの移動）
- **Content Script (pagination handler)** → REQ-2: ページネーション（H/Lキーでのページ移動）
- **Content Script (help overlay)** → REQ-3: ショートカットヘルプ（?キーでのヘルプ表示）
- **Performance optimizations** → REQ-4: パフォーマンスと互換性（100ms以内の起動）

### User Story Coverage
- **検索結果のナビゲーション**: Content ScriptがキーボードイベントをリッスンしDOMを操作
- **ページネーション**: ページネーションリンクの自動検出とクリックシミュレーション
- **ショートカットヘルプ**: オーバーレイ要素の動的生成と表示制御
- **パフォーマンス**: 軽量な実装とMutationObserverによる効率的なDOM監視

## Architecture
### システムアーキテクチャ
```mermaid
graph TB
    A[Chrome Extension] --> B[Manifest V3]
    B --> C[Content Script]
    B --> D[Service Worker]
    
    C --> E[DOM Manipulation]
    C --> F[Keyboard Event Handler]
    C --> G[MutationObserver]
    
    D --> H[Extension State]
    D --> I[Message Handler]
    
    E --> J[Search Results]
    E --> K[Pagination]
    E --> L[Help Overlay]
```

### Technology Stack
- **Extension Framework**: Chrome Extension Manifest V3
- **Programming Language**: TypeScript
- **Build Tool**: Vite (TypeScript compilation & bundling)
- **Testing Framework**: Vitest + @testing-library/dom
- **Development Tools**: Chrome DevTools, Extension Reloader

### Architecture Decision Rationale
- **Manifest V3**: 最新のChrome拡張機能仕様で、セキュリティと性能が向上
- **TypeScript**: 型安全性により、DOM操作時のエラーを防止
- **Content Script中心**: ページ固有の機能のため、バックグラウンドスクリプトは最小限
- **MutationObserver**: Googleの動的なDOM変更に対応するため必須

## Data Flow
### Primary User Flow - 検索結果ナビゲーション
```mermaid
sequenceDiagram
    participant User
    participant ContentScript
    participant DOM
    participant VisualFeedback
    
    User->>ContentScript: Press J/K key
    ContentScript->>ContentScript: Validate key event
    ContentScript->>DOM: Find current/next result
    ContentScript->>DOM: Update focus
    ContentScript->>VisualFeedback: Apply highlight
    VisualFeedback-->>User: Visual confirmation
```

### ページ遷移フロー
```mermaid
sequenceDiagram
    participant User
    participant ContentScript
    participant DOM
    participant Browser
    
    User->>ContentScript: Press H/L key
    ContentScript->>DOM: Find pagination links
    ContentScript->>DOM: Simulate click
    DOM->>Browser: Navigate to page
    Browser-->>ContentScript: Page loaded
    ContentScript->>DOM: Re-initialize shortcuts
```

## Components and Interfaces

### Content Script Modules

| Module | Responsibility | Key Methods |
|--------|---------------|-------------|
| `KeyboardHandler` | キーボードイベントの処理 | `init()`, `handleKeypress()`, `destroy()` |
| `NavigationController` | 検索結果間の移動制御 | `moveToNext()`, `moveToPrevious()`, `selectCurrent()` |
| `PaginationController` | ページ遷移の制御 | `navigateNext()`, `navigatePrevious()` |
| `HelpOverlay` | ヘルプ表示の管理 | `show()`, `hide()`, `toggle()` |
| `DOMObserver` | DOM変更の監視 | `observe()`, `disconnect()`, `handleMutation()` |
| `ResultHighlighter` | 視覚的フィードバック | `highlight()`, `clearHighlight()` |

### TypeScript Types
```typescript
type SearchResult = {
  element: HTMLElement;
  title: string;
  url: string;
  index: number;
};

type KeyboardShortcut = {
  key: string;
  modifiers?: string[];
  action: () => void;
  description: string;
};

type ExtensionState = {
  currentIndex: number;
  totalResults: number;
  isHelpVisible: boolean;
  isEnabled: boolean;
};
```

### DOM Selectors Strategy
```typescript
type Selectors = {
  searchResults: string[];      // 複数の候補セレクタ
  resultTitle: string[];
  resultLink: string[];
  paginationNext: string[];
  paginationPrev: string[];
  searchContainer: string;
};
```

## Data Models

### Domain Entities
1. **SearchResult**: Google検索結果の個別アイテム
2. **KeyboardShortcut**: キーボードショートカットの定義
3. **ExtensionState**: 拡張機能の現在の状態

### Entity Relationships
```mermaid
erDiagram
    ExtensionState ||--o{ SearchResult : "tracks current"
    ExtensionState ||--|| HelpOverlay : "controls"
    KeyboardShortcut ||--|| Action : "triggers"
    SearchResult ||--|| DOMElement : "represents"
```

## Error Handling

### エラー処理戦略
1. **DOM要素が見つからない場合**
   - フォールバックセレクタを試行
   - console.warnでログ出力（開発時のデバッグ用）
   - ユーザーには影響を与えない（graceful degradation）

2. **キーボードイベントの競合**
   - 入力フィールドにフォーカスがある場合は無効化
   - 他の拡張機能との競合は検出できないため、ドキュメントで注意喚起

3. **ページ構造の変更**
   - MutationObserverで変更を検出
   - セレクタの再評価
   - 必要に応じて再初期化

## Security Considerations

### Content Security Policy (CSP)
Manifest V3のデフォルトCSPに準拠：
- インラインスクリプトなし（全てのJavaScriptは外部ファイル）
- `eval()`や`new Function()`の使用禁止
- 外部スクリプトの読み込み禁止

### DOM操作のセキュリティ
- `innerHTML`の使用を避け、`textContent`や`createElement`を使用
- ユーザー入力は扱わないため、XSSリスクは最小限
- 拡張機能が追加する要素には明確なクラス名プレフィックスを使用

### 権限の最小化
```json
{
  "permissions": [],
  "host_permissions": ["https://www.google.com/*"],
  "content_scripts": [{
    "matches": ["https://www.google.com/search*"],
    "js": ["content-script.js"],
    "run_at": "document_end"
  }]
}
```

## Performance & Scalability

### Performance Targets
| Metric | Target | Measurement |
|--------|--------|-------------|
| 初期化時間 | < 100ms | Content Script実行からショートカット有効化まで |
| キー入力応答 | < 16ms | キー押下から視覚的フィードバックまで |
| DOM操作 | < 50ms | フォーカス移動とハイライト適用 |
| メモリ使用量 | < 10MB | 拡張機能のメモリフットプリント |

### 最適化戦略
1. **効率的なDOM選択**
   - querySelectorAllの結果をキャッシュ
   - 必要最小限のDOM走査

2. **イベントハンドリング**
   - イベントデリゲーションの使用
   - デバウンス/スロットリングは不要（キーボードイベントは頻度が低い）

3. **MutationObserver**
   - 監視対象を検索結果コンテナに限定
   - 不要な監視はすぐに解除

## Testing Strategy

### Test Coverage Requirements
- **Unit Tests**: ≥80% カバレッジ（ビジネスロジック）
- **Integration Tests**: DOM操作とイベントハンドリング
- **Manual Tests**: 実際のGoogle検索ページでの動作確認

### Testing Approach
1. **Unit Testing**
   ```typescript
   // KeyboardHandler.test.ts
   describe('KeyboardHandler', () => {
     it('should move to next result on J key press', () => {
       // Test implementation
     });
   });
   ```

2. **DOM Testing**
   ```typescript
   // NavigationController.test.ts
   describe('NavigationController', () => {
     it('should highlight selected search result', () => {
       // Test with jsdom
     });
   });
   ```

3. **Manual Testing Checklist**
   - [ ] J/Kキーで上下移動
   - [ ] 矢印キーで上下移動
   - [ ] Enterで選択したリンクを開く
   - [ ] H/Lでページ遷移
   - [ ] ?でヘルプ表示
   - [ ] 動的コンテンツ読み込み後も動作継続

### Development Workflow
```mermaid
graph LR
    A[Code] --> B[TypeScript Compile]
    B --> C[Unit Tests]
    C --> D[Build Extension]
    D --> E[Load in Chrome]
    E --> F[Manual Test]
    F --> G[Package]
```

## Implementation Considerations

### ブラウザ互換性
- Chrome/Chromium: 完全サポート
- Edge: Chromiumベースのため動作可能
- Firefox/Safari: 非対応（Manifest V3の実装差異）

### 国際化対応
- 現時点では日本語とGoogle.co.jpに特化
- 将来的には他言語版Googleへの対応も検討

### 保守性
- セレクタの外部設定ファイル化を検討
- エラーレポート機能の追加（ユーザー同意前提）
- 自動テストによるGoogle DOM変更の早期検出