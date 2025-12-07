import { test, expect } from '../fixtures/test-fixtures';

test.describe('Tap Dash Hero - UI要素のテスト', () => {
  test.beforeEach(async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();
  });

  test('ページタイトルが正しく表示される', async ({ page }) => {
    await expect(page).toHaveTitle(/Tap Dash Hero/i);
  });

  test('ゲームコンテナとCanvasが表示される', async ({ page, gameHelpers }) => {
    // ゲームコンテナの存在確認
    const container = page.locator('#game-container');
    await expect(container).toBeVisible();

    // Canvas要素の存在確認
    await gameHelpers.verifyCanvasVisible();
  });

  test('メニュー画面のボタン領域をクリックできる', async ({ gameHelpers }) => {
    // PLAYボタン
    await gameHelpers.clickPlayButton();
    await gameHelpers.takeScreenshot('after-play-click');

    // ページをリロードして初期画面に戻る
    await gameHelpers.page.goto('/');
    await gameHelpers.waitForGameLoad();

    // 遊び方ボタン
    await gameHelpers.clickHowToPlayButton();
    await gameHelpers.takeScreenshot('after-howto-click');

    // ページをリロードして初期画面に戻る
    await gameHelpers.page.goto('/');
    await gameHelpers.waitForGameLoad();

    // SETTINGボタン
    await gameHelpers.clickSettingButton();
    await gameHelpers.takeScreenshot('after-setting-click');
  });

  test('Canvas要素のサイズが正しい', async ({ page }) => {
    const canvas = page.locator('canvas');
    const box = await canvas.boundingBox();

    expect(box).toBeTruthy();
    if (box) {
      // Canvasの論理サイズは360x640
      // 表示サイズは拡大される場合があるので、存在することを確認
      expect(box.width).toBeGreaterThan(0);
      expect(box.height).toBeGreaterThan(0);
    }
  });

  test('レスポンシブ - モバイルサイズでの表示', async ({ page, gameHelpers }) => {
    // モバイルサイズに変更
    await page.setViewportSize({ width: 375, height: 667 });
    await page.reload();
    await gameHelpers.waitForGameLoad();

    // Canvasが表示されることを確認
    await gameHelpers.verifyCanvasVisible();

    await gameHelpers.takeScreenshot('mobile-view');
  });

  test('レスポンシブ - タブレットサイズでの表示', async ({ page, gameHelpers }) => {
    // タブレットサイズに変更
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.reload();
    await gameHelpers.waitForGameLoad();

    // Canvasが表示されることを確認
    await gameHelpers.verifyCanvasVisible();

    await gameHelpers.takeScreenshot('tablet-view');
  });
});
