import { test, expect } from '../fixtures/test-fixtures';

test.describe('Tap Dash Hero - パフォーマンステスト', () => {
  test('ページの読み込み時間が許容範囲内', async ({ page }) => {
    const startTime = Date.now();

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('#game-container', { state: 'visible' });

    const loadTime = Date.now() - startTime;

    // 5秒以内に読み込みが完了することを確認
    expect(loadTime).toBeLessThan(5000);

    console.log(`ページ読み込み時間: ${loadTime}ms`);
  });

  test('ゲームの初期化が速やかに完了する', async ({ page, gameHelpers }) => {
    const startTime = Date.now();

    await page.goto('/');
    await gameHelpers.waitForGameLoad();

    const initTime = Date.now() - startTime;

    // 10秒以内に初期化が完了することを確認
    expect(initTime).toBeLessThan(10000);

    console.log(`ゲーム初期化時間: ${initTime}ms`);
  });

  test('ゲームプレイ中のメモリ使用量をチェック', async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();

    // ゲームを開始
    await gameHelpers.clickPlayButton();

    // 少しプレイ
    for (let i = 0; i < 5; i++) {
      await gameHelpers.tapGame();
    }

    // パフォーマンスメトリクスを取得
    const metrics = await page.evaluate(() => {
      return {
        memory: (performance as any).memory
          ? (performance as any).memory.usedJSHeapSize
          : null,
      };
    });

    // メモリ使用量が取得できる場合のみチェック
    if (metrics.memory) {
      // 200MB以下であることを確認（Canvasゲームは多めに設定）
      expect(metrics.memory).toBeLessThan(200 * 1024 * 1024);
      console.log(`メモリ使用量: ${(metrics.memory / 1024 / 1024).toFixed(2)}MB`);
    }
  });

  test('複数回のページ遷移が安定している', async ({ page, gameHelpers }) => {
    // 3回リロードしてもゲームが正常に動作することを確認
    for (let i = 0; i < 3; i++) {
      await page.goto('/');
      await gameHelpers.waitForGameLoad();
      await gameHelpers.verifyCanvasVisible();

      console.log(`リロード ${i + 1}/3 完了`);
    }
  });
});
