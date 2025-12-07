import { test, expect } from '../fixtures/test-fixtures';

test.describe('音声再生テスト', () => {
  test.beforeEach(async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();
  });

  test('ゲームが音声コンテキストを持っている', async ({ page }) => {
    // ゲームの音声コンテキストが存在するか確認
    const hasAudioContext = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') {
        return false;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene) {
        return false;
      }

      // Phaserの音声システムが存在するか確認
      return activeScene.sound && typeof activeScene.sound === 'object';
    });

    console.log(`音声コンテキスト存在: ${hasAudioContext}`);
    expect(hasAudioContext).toBe(true);
  });

  test('ゲーム開始時にBGMが再生される', async ({ page, gameHelpers }) => {
    // ゲーム開始前の音声状態を取得
    const audioBeforeStart = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      return {
        soundsCount: activeScene.sound.sounds?.length || 0,
        playingSounds: activeScene.sound.sounds?.filter((s: any) => s.isPlaying).length || 0,
      };
    });

    console.log('=== ゲーム開始前の音声状態 ===');
    console.log(JSON.stringify(audioBeforeStart, null, 2));

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // ゲーム開始後の音声状態を取得
    const audioAfterStart = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      const sounds = activeScene.sound.sounds || [];
      return {
        soundsCount: sounds.length,
        playingSounds: sounds.filter((s: any) => s.isPlaying).length,
        soundDetails: sounds.map((s: any) => ({
          key: s.key,
          isPlaying: s.isPlaying,
          isPaused: s.isPaused,
          isDecoding: s.isDecoding,
          duration: s.duration,
          loop: s.loop,
        })),
      };
    });

    console.log('=== ゲーム開始後の音声状態 ===');
    console.log(JSON.stringify(audioAfterStart, null, 2));

    // スクリーンショット
    await gameHelpers.takeScreenshot('audio-after-start');

    // 音声が再生されているか確認
    expect(audioAfterStart).not.toBeNull();
    expect(audioAfterStart!.playingSounds).toBeGreaterThan(0);
    console.log('✓ BGMが再生されています');
  });

  test('タップ時に効果音が再生される', async ({ page, gameHelpers }) => {
    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // タップ前の音声状態
    const audioBeforeTap = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      return {
        soundsCount: activeScene.sound.sounds?.length || 0,
        playingSounds: activeScene.sound.sounds?.filter((s: any) => s.isPlaying).length || 0,
      };
    });

    console.log('=== タップ前の音声状態 ===');
    console.log(JSON.stringify(audioBeforeTap, null, 2));

    // タップを実行
    await gameHelpers.tapGame();

    // 音声再生の開始を待機
    await page.waitForTimeout(100);

    // タップ後の音声状態
    const audioAfterTap = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      const sounds = activeScene.sound.sounds || [];
      return {
        soundsCount: sounds.length,
        playingSounds: sounds.filter((s: any) => s.isPlaying).length,
        soundDetails: sounds.map((s: any) => ({
          key: s.key,
          isPlaying: s.isPlaying,
          duration: s.duration,
          loop: s.loop,
        })),
      };
    });

    console.log('=== タップ後の音声状態 ===');
    console.log(JSON.stringify(audioAfterTap, null, 2));

    // スクリーンショット
    await gameHelpers.takeScreenshot('audio-after-tap');

    // 音声数が増加したか、または再生中の音声があるか確認
    expect(audioAfterTap).not.toBeNull();
    expect(audioBeforeTap).not.toBeNull();

    const soundsIncreased = audioAfterTap!.soundsCount > audioBeforeTap!.soundsCount;
    const hasSoundsPlaying = audioAfterTap!.playingSounds > 0;

    expect(soundsIncreased || hasSoundsPlaying).toBe(true);
    console.log('✓ タップ時に効果音が再生されました');
  });

  test('敵を倒した時に効果音が再生される', async ({ page, gameHelpers }) => {
    // このテストは長時間かかる可能性があるため、タイムアウトを45秒に設定
    test.setTimeout(45000);

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    console.log('=== 敵を倒した時の音声テスト開始 ===');

    // 初期音声状態
    const initialAudio = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      return {
        soundsCount: activeScene.sound.sounds?.length || 0,
      };
    });

    console.log(`初期音声数: ${initialAudio?.soundsCount}`);

    // 敵の方向に複数回タップして敵を倒す試み
    for (let i = 0; i < 10; i++) {
      const enemyCount = await gameHelpers.getEnemyCount();

      if (enemyCount > 0) {
        await gameHelpers.tapTowardsNearestEnemy();

        // 音声再生の開始を待機
        await page.waitForTimeout(200);

        // 音声状態をチェック
        const currentAudio = await page.evaluate(() => {
          // @ts-ignore
          if (typeof game === 'undefined') return null;

          // @ts-ignore
          const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
          if (!activeScene || !activeScene.sound) return null;

          const sounds = activeScene.sound.sounds || [];
          return {
            soundsCount: sounds.length,
            playingSounds: sounds.filter((s: any) => s.isPlaying).length,
            recentSounds: sounds.slice(-3).map((s: any) => ({
              key: s.key,
              isPlaying: s.isPlaying,
            })),
          };
        });

        if (currentAudio && currentAudio.soundsCount > (initialAudio?.soundsCount || 0)) {
          console.log(`${i + 1}回目のタップ後: 音声数 = ${currentAudio.soundsCount}`);
          console.log(`最近の音声:`, currentAudio.recentSounds);
        }
      } else {
        await page.waitForTimeout(500);
      }
    }

    // 最終音声状態
    const finalAudio = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      const sounds = activeScene.sound.sounds || [];
      return {
        soundsCount: sounds.length,
        playingSounds: sounds.filter((s: any) => s.isPlaying).length,
        allSoundKeys: sounds.map((s: any) => s.key),
      };
    });

    console.log('=== 最終音声状態 ===')
    console.log(JSON.stringify(finalAudio, null, 2));

    await gameHelpers.takeScreenshot('audio-enemy-defeat-test');

    // 音声が追加されたか確認
    expect(finalAudio).not.toBeNull();
    expect(initialAudio).not.toBeNull();
    expect(finalAudio!.soundsCount).toBeGreaterThan(initialAudio!.soundsCount);
    console.log('✓ 敵を倒した時に効果音が再生されました');
    console.log(`音声数の変化: ${initialAudio!.soundsCount} → ${finalAudio!.soundsCount}`);
  });

  test('音声が読み込まれているか確認', async ({ page }) => {
    // ゲームの音声アセットが読み込まれているか確認
    const audioAssets = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      const result: any = {
        cacheAudio: [],
        textureManager: null,
      };

      // キャッシュされた音声ファイルを確認
      // @ts-ignore
      if (game.cache && game.cache.audio) {
        // @ts-ignore
        const audioCache = game.cache.audio.entries;
        if (audioCache) {
          result.cacheAudio = Object.keys(audioCache.entries || audioCache);
        }
      }

      // アクティブシーンから音声情報を取得
      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (activeScene && activeScene.cache && activeScene.cache.audio) {
        result.sceneCacheAudio = Object.keys(activeScene.cache.audio.entries || {});
      }

      return result;
    });

    console.log('=== 音声アセット情報 ===')
    console.log(JSON.stringify(audioAssets, null, 2));

    expect(audioAssets).not.toBeNull();
    expect(audioAssets!.cacheAudio).toBeDefined();
    expect(audioAssets!.cacheAudio.length).toBeGreaterThan(0);
    console.log(`✓ ${audioAssets!.cacheAudio.length}個の音声ファイルが読み込まれています`);
    console.log('音声ファイル:', audioAssets!.cacheAudio.join(', '));
  });

  test('すべての音声が再生可能な状態か確認', async ({ page, gameHelpers }) => {
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // 音声システムの状態を詳細に確認
    const soundSystemStatus = await page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') return null;

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());
      if (!activeScene || !activeScene.sound) return null;

      const soundManager = activeScene.sound;

      return {
        mute: soundManager.mute,
        volume: soundManager.volume,
        pauseOnBlur: soundManager.pauseOnBlur,
        locked: soundManager.locked,
        soundsCount: soundManager.sounds?.length || 0,
        sounds: soundManager.sounds?.map((s: any) => ({
          key: s.key,
          isPlaying: s.isPlaying,
          isPaused: s.isPaused,
          volume: s.volume,
          mute: s.mute,
          loop: s.loop,
        })) || [],
      };
    });

    console.log('=== 音声システムの状態 ===');
    console.log(JSON.stringify(soundSystemStatus, null, 2));

    expect(soundSystemStatus).not.toBeNull();
    console.log(`ミュート状態: ${soundSystemStatus!.mute}`);
    console.log(`音量: ${soundSystemStatus!.volume}`);
    console.log(`ロック状態: ${soundSystemStatus!.locked}`);
    console.log(`音声数: ${soundSystemStatus!.soundsCount}`);

    // 音声がミュートされていないことを確認
    expect(soundSystemStatus!.mute).toBe(false);
    // 音声コンテキストがロックされていないことを確認
    expect(soundSystemStatus!.locked).toBe(false);
    console.log('✓ 音声システムは正常に動作する状態です');

    await gameHelpers.takeScreenshot('audio-system-status');
  });
});
