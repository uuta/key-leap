import { SiteAdapter } from '../../adapters/base/site-adapter';

/**
 * サイト検出とアダプター選択
 */
export class SiteDetector {
  private adapters: SiteAdapter[] = [];

  /**
   * アダプターを登録
   */
  registerAdapter(adapter: SiteAdapter): void {
    this.adapters.push(adapter);
  }

  /**
   * 複数のアダプターを一括登録
   */
  registerAdapters(adapters: SiteAdapter[]): void {
    this.adapters.push(...adapters);
  }

  /**
   * 現在のページに適したアダプターを検出
   */
  detectAdapter(url: string = window.location.href, doc: Document = document): SiteAdapter | null {
    for (const adapter of this.adapters) {
      if (adapter.canHandle(url, doc)) {
        console.log(`Detected adapter: ${adapter.name} for URL: ${url}`);
        return adapter;
      }
    }

    console.log(`No adapter found for URL: ${url}`);
    return null;
  }

  /**
   * 登録済みアダプターの一覧を取得
   */
  getRegisteredAdapters(): SiteAdapter[] {
    return [...this.adapters];
  }

  /**
   * 全アダプターをクリア
   */
  clearAdapters(): void {
    this.adapters = [];
  }
}
