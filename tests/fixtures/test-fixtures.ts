import { test as base } from '@playwright/test';
import { GameHelpers } from '../helpers/game-helpers';

/**
 * カスタムフィクスチャの型定義
 */
type CustomFixtures = {
  gameHelpers: GameHelpers;
};

/**
 * 拡張されたテストフィクスチャ
 * 各テストで gameHelpers を自動的に利用可能にする
 */
export const test = base.extend<CustomFixtures>({
  gameHelpers: async ({ page }, use) => {
    const helpers = new GameHelpers(page);
    await use(helpers);
  },
});

export { expect } from '@playwright/test';
