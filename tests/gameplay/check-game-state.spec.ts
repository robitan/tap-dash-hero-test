import { test } from '../fixtures/test-fixtures';

test.describe('ゲーム状態の確認', () => {
  test('ゲーム内部の状態を確認', async ({ page, gameHelpers }) => {
    await page.goto('/');
    await gameHelpers.waitForGameLoad();

    // ゲームを開始
    await gameHelpers.clickPlayButton();
    await gameHelpers.waitForGameStart();

    // 少し待機（敵が出現するまで）
    await page.waitForTimeout(3000);

    // ゲームの内部状態を確認（より詳細に）
    const gameState = await page.evaluate(() => {
      const result: any = {};

      // gameオブジェクトが存在する場合
      if (typeof game !== 'undefined') {
        result.gameExists = true;

        // シーン情報を確認
        if (game.scene) {
          result.sceneManager = {
            keys: Object.keys(game.scene),
            scenes: game.scene.scenes ? game.scene.scenes.map((s: any) => ({
              key: s.scene?.key,
              isActive: s.scene?.isActive?.(),
              systems: s.sys ? Object.keys(s.sys) : null,
            })) : null,
          };

          // アクティブなシーンを取得
          const activeScenes = game.scene.scenes?.filter((s: any) => s.scene?.isActive?.()) || [];

          result.activeScenes = activeScenes.map((scene: any) => {
            const sceneData: any = {
              key: scene.scene?.key,
              children: null,
              childrenCount: 0,
              childrenList: [],
            };

            // シーンの子要素（ゲームオブジェクト）を確認
            if (scene.children) {
              sceneData.childrenCount = scene.children.list?.length || 0;
              sceneData.childrenList = scene.children.list?.map((child: any) => ({
                type: child.type,
                name: child.name,
                x: child.x,
                y: child.y,
                texture: child.texture?.key,
                active: child.active,
                visible: child.visible,
              })) || [];
            }

            return sceneData;
          });
        }
      }

      return result;
    });

    console.log('=== ゲーム状態の確認 ===');
    console.log(JSON.stringify(gameState, null, 2));
  });
});
