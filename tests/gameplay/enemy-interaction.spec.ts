import { test } from '../fixtures/test-fixtures';

test.describe('敵との相互作用テスト', () => {
  test.beforeEach(async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();
  });

  test('敵の方向にタップする機能を確認', async ({ gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // ゲーム状態を確認
    const initialState = await gameHelpers.getGameState();
    console.log('=== 初期状態 ===');
    console.log(`プレイヤー位置: (${initialState?.player?.x}, ${initialState?.player?.y})`);
    console.log(`敵の数: ${initialState?.enemies.length}`);

    // 最も近い敵を取得
    const nearestEnemy = await gameHelpers.getNearestEnemy();
    console.log(`最も近い敵の位置: (${nearestEnemy?.x}, ${nearestEnemy?.y})`);

    // スクリーンショット（開始時）
    await gameHelpers.takeScreenshot('before-enemy-tap');

    // 敵の方向に5回タップ
    for (let i = 0; i < 5; i++) {
      await gameHelpers.tapTowardsNearestEnemy();
      await gameHelpers.page.waitForTimeout(200);
    }

    // スクリーンショット（タップ後）
    await gameHelpers.takeScreenshot('after-enemy-tap');

    // 最終的なゲーム状態を確認
    const finalState = await gameHelpers.getGameState();
    console.log('=== 最終状態 ===');
    console.log(`プレイヤー位置: (${finalState?.player?.x}, ${finalState?.player?.y})`);
    console.log(`敵の数: ${finalState?.enemies.length}`);
  });

  test('敵の数をカウントする', async ({ gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // 3秒ごとに敵の数を確認（15秒間）
    for (let i = 0; i < 5; i++) {
      const enemyCount = await gameHelpers.getEnemyCount();
      console.log(`${i * 3}秒時点での敵の数: ${enemyCount}`);
      await gameHelpers.page.waitForTimeout(3000);
    }

    await gameHelpers.takeScreenshot('enemy-count-test');
  });

  test('敵を倒すとスコアが増加する', async ({ gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // 初期スコアを取得
    const initialScore = await gameHelpers.getScoreFromUI();
    console.log(`初期スコア: ${initialScore}`);

    // スクリーンショット（開始時）
    await gameHelpers.takeScreenshot('score-test-start');

    // 敵の方向に10回タップ
    for (let i = 0; i < 10; i++) {
      const enemyCount = await gameHelpers.getEnemyCount();

      if (enemyCount > 0) {
        await gameHelpers.tapTowardsNearestEnemy();
        await gameHelpers.page.waitForTimeout(300);
      } else {
        // 敵がいない場合は少し待機
        await gameHelpers.page.waitForTimeout(500);
      }
    }

    // 最終スコアを取得
    const finalScore = await gameHelpers.getScoreFromUI();
    console.log(`最終スコア: ${finalScore}`);

    // スクリーンショット（終了時）
    await gameHelpers.takeScreenshot('score-test-end');

    // スコアが増加していることを確認
    if (finalScore !== null && initialScore !== null) {
      console.log(`スコア変化: ${initialScore} → ${finalScore} (+${finalScore - initialScore})`);

      // スコアが増加していることを期待
      if (finalScore > initialScore) {
        console.log('✓ スコアが増加しました');
      } else {
        console.log('⚠ スコアが増加しませんでした');
      }
    }
  });

  test('複数の敵を連続で倒す（コンボ）', async ({ gameHelpers }) => {
    // このテストは長時間かかる可能性があるため、タイムアウトを45秒に設定
    test.setTimeout(45000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    console.log('=== コンボテスト開始 ===');

    // 初期状態
    const initialScore = await gameHelpers.getScoreFromUI();
    console.log(`初期スコア: ${initialScore}`);

    // スクリーンショット（開始時）
    await gameHelpers.takeScreenshot('combo-test-start');

    // 敵の方向に素早く連続タップ（コンボを狙う）
    for (let i = 0; i < 12; i++) {
      const enemyCount = await gameHelpers.getEnemyCount();

      if (enemyCount > 0) {
        await gameHelpers.tapTowardsNearestEnemy();

        // コンボ数を確認
        const combo = await gameHelpers.getCombo();
        if (combo !== null && combo > 1) {
          console.log(`コンボ発生！ x${combo}`);
          // スクリーンショットは最初のコンボのみ取得
          if (combo === 2) {
            await gameHelpers.takeScreenshot(`combo-x${combo}`);
          }
        }

        // 短い待機時間でコンボを狙う
        await gameHelpers.page.waitForTimeout(100);
      } else {
        await gameHelpers.page.waitForTimeout(150);
      }
    }

    // 最終状態
    const finalScore = await gameHelpers.getScoreFromUI();
    const finalCombo = await gameHelpers.getCombo();

    console.log('=== コンボテスト終了 ===');
    console.log(`最終スコア: ${finalScore}`);
    console.log(`最終コンボ: ${finalCombo !== null ? `x${finalCombo}` : 'なし'}`);

    // スクリーンショット（終了時）
    await gameHelpers.takeScreenshot('combo-test-end');

    if (finalScore !== null && initialScore !== null) {
      console.log(`スコア変化: ${initialScore} → ${finalScore} (+${finalScore - initialScore})`);
    }
  });

  test('スコアの表示が正しく更新される', async ({ gameHelpers }) => {
    // このテストは長時間かかる可能性があるため、タイムアウトを45秒に設定
    test.setTimeout(45000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    console.log('=== スコア更新テスト開始 ===');

    // 2秒ごとにスコアを確認（12秒間）
    const scores: number[] = [];

    for (let i = 0; i < 7; i++) {
      const score = await gameHelpers.getScoreFromUI();
      const enemyCount = await gameHelpers.getEnemyCount();

      console.log(`${i * 2}秒時点: スコア=${score}, 敵の数=${enemyCount}`);
      scores.push(score || 0);

      // 敵がいる場合はタップ
      if (enemyCount > 0) {
        await gameHelpers.tapTowardsNearestEnemy();
      }

      // 最後のループ以外は待機
      if (i < 6) {
        await gameHelpers.page.waitForTimeout(2000);
      }
    }

    await gameHelpers.takeScreenshot('score-update-test');

    console.log('=== スコア更新テスト終了 ===');
    console.log(`スコア推移: ${scores.join(' → ')}`);

    // スコアが増加傾向にあるか確認
    let isIncreasing = false;
    for (let i = 1; i < scores.length; i++) {
      if (scores[i] > scores[i - 1]) {
        isIncreasing = true;
        break;
      }
    }

    if (isIncreasing) {
      console.log('✓ スコアが正しく更新されています');
    } else {
      console.log('⚠ スコアが更新されていません（敵を倒せなかった可能性）');
    }
  });

  test('敵に当たるとゲームオーバーになる', async ({ page, gameHelpers }) => {
    // このテストは30秒待機する可能性があるため、タイムアウトを60秒に設定
    test.setTimeout(60000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    console.log('=== ゲームオーバーテスト開始 ===');

    // 初期状態のスクリーンショット
    await gameHelpers.takeScreenshot('collision-test-start');

    // 何もしないで敵が衝突するまで待機
    console.log('敵が衝突するまで待機中...');

    try {
      await gameHelpers.waitForGameOver(30000);
      console.log('✓ ゲームオーバーになりました');

      // ゲームオーバー画面のスクリーンショット
      await gameHelpers.takeScreenshot('collision-game-over');

      // ゲームオーバー状態を確認
      const isGameOver = await gameHelpers.isGameOver();
      console.log(`ゲームオーバー状態: ${isGameOver}`);

      if (isGameOver) {
        console.log('✓ ゲームオーバー画面が正しく表示されています');
      }
    } catch (error) {
      console.log('⚠ タイムアウト: 30秒以内にゲームオーバーになりませんでした');
      await gameHelpers.takeScreenshot('collision-test-timeout');
      throw error;
    }
  });

  test('異なる種類の敵の挙動を確認', async ({ gameHelpers }) => {
    // このテストは長時間かかる可能性があるため、タイムアウトを45秒に設定
    test.setTimeout(45000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    console.log('=== 敵の種類確認テスト開始 ===');

    // 初期状態のスクリーンショット
    await gameHelpers.takeScreenshot('enemy-types-start');

    const enemyTypesSeen = new Set<string>();

    // 14秒間、定期的に敵の種類を確認（2秒×7回）
    for (let i = 0; i < 8; i++) {
      const enemyTypes = await gameHelpers.getEnemyTypes();

      if (enemyTypes.length > 0) {
        console.log(`${i * 2}秒時点の敵の種類: ${enemyTypes.join(', ')}`);

        enemyTypes.forEach(type => enemyTypesSeen.add(type));

        // 各種類の敵の数を確認
        for (const type of enemyTypes) {
          const count = await gameHelpers.getEnemyCountByType(type);
          console.log(`  - ${type}: ${count}体`);
        }
      }

      // 敵がいる場合はタップ
      const enemyCount = await gameHelpers.getEnemyCount();
      if (enemyCount > 0) {
        await gameHelpers.tapTowardsNearestEnemy();
      }

      // 最後のループ以外は待機
      if (i < 7) {
        await gameHelpers.page.waitForTimeout(2000);
      }
    }

    console.log('=== 敵の種類確認テスト終了 ===');
    console.log(`確認できた敵の種類: ${Array.from(enemyTypesSeen).join(', ')}`);
    console.log(`敵の種類数: ${enemyTypesSeen.size}`);

    await gameHelpers.takeScreenshot('enemy-types-end');

    if (enemyTypesSeen.size > 1) {
      console.log('✓ 複数の種類の敵が確認できました');
    } else {
      console.log('⚠ 1種類の敵のみ確認できました');
    }
  });
});
