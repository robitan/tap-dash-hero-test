import { test, expect } from '../fixtures/test-fixtures';

test.describe('Tap Dash Hero - 基本的なゲームプレイ', () => {
  test.beforeEach(async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();
  });

  test('ゲームが正常に読み込まれる', async ({ page, gameHelpers }) => {
    // ページタイトルが正しいことを確認
    await gameHelpers.verifyTitle();

    // Canvasが表示されていることを確認
    await gameHelpers.verifyCanvasVisible();

    // スクリーンショットを撮影
    await gameHelpers.takeScreenshot('game-loaded');
  });

  test('PLAYボタンをクリックしてゲームを開始できる', async ({ gameHelpers }) => {
    // PLAYボタンをクリック
    await gameHelpers.clickPlayButton();

    // ゲームが開始されるまで待機
    await gameHelpers.waitForGameStart();

    // ゲーム画面に遷移したことを確認
    await gameHelpers.takeScreenshot('game-started');
  });

  test('ゲーム中にタップ操作が動作する', async ({ gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();

    // ゲームが開始されるまで待機
    await gameHelpers.waitForGameStart();

    // 3回タップ
    await gameHelpers.multiTap(3, 300);

    await gameHelpers.takeScreenshot('after-taps');
  });

  test('ゲームを10秒間プレイする', async ({ gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();

    // ゲームが開始されるまで待機
    await gameHelpers.waitForGameStart();

    // 開始直後のスクリーンショット
    await gameHelpers.takeScreenshot('game-play-start');

    // 10秒間、適度にタップしながらプレイ
    for (let i = 0; i < 10; i++) {
      await gameHelpers.tapGame();
      await gameHelpers.tapGame();
    }

    // 終了時のスクリーンショット
    await gameHelpers.takeScreenshot('game-play-end');
  });

  test('連続タップの動作確認', async ({ gameHelpers }) => {
    await gameHelpers.clickPlayButton();

    // ゲームが開始されるまで待機
    await gameHelpers.waitForGameStart();

    // 5回連続タップ
    await gameHelpers.multiTap(5, 200);

    await gameHelpers.takeScreenshot('multi-tap-result');
  });

  test('ゲームオーバーになることを確認', async ({ page, gameHelpers }) => {
    // このテストは30秒待機するため、タイムアウトを60秒に設定
    test.setTimeout(60000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // ゲーム開始直後のスクリーンショット
    await gameHelpers.takeScreenshot('before-game-over');

    // 何もしないで30秒待機（敵が衝突してゲームオーバーになるまで）
    await page.waitForTimeout(30000);

    // ゲームオーバー画面のスクリーンショット
    await gameHelpers.takeScreenshot('game-over-screen');
  });
});
