import { Navigable } from '@/core/navigation/types/navigable';
import { NavigationStrategy } from '@/core/navigation/types/navigation-strategy';

/**
 * 順次ナビゲーション戦略
 * リスト形式の要素を順番に移動する
 */
export class SequentialStrategy implements NavigationStrategy {
  name = 'sequential';

  next(current: Navigable | undefined, collection: Navigable[]): Navigable | undefined {
    if (collection.length === 0) return undefined;

    if (!current) {
      return collection[0];
    }

    const currentIndex = collection.findIndex((item) => item.id === current.id);
    if (currentIndex === -1 || currentIndex === collection.length - 1) {
      return collection[0]; // ループバック
    }

    return collection[currentIndex + 1];
  }

  previous(current: Navigable | undefined, collection: Navigable[]): Navigable | undefined {
    if (collection.length === 0) return undefined;

    if (!current) {
      return collection[collection.length - 1];
    }

    const currentIndex = collection.findIndex((item) => item.id === current.id);
    if (currentIndex === -1 || currentIndex === 0) {
      return collection[collection.length - 1]; // ループバック
    }

    return collection[currentIndex - 1];
  }

  first(collection: Navigable[]): Navigable | undefined {
    return collection.length > 0 ? collection[0] : undefined;
  }

  last(collection: Navigable[]): Navigable | undefined {
    return collection.length > 0 ? collection[collection.length - 1] : undefined;
  }

  goTo(index: number, collection: Navigable[]): Navigable | undefined {
    if (index < 0 || index >= collection.length) {
      return undefined;
    }
    return collection[index];
  }
}
