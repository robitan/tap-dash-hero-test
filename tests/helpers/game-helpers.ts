import { Page, expect } from '@playwright/test';

/**
 * Tap Dash Hero ゲーム関連のヘルパー関数
 */
export class GameHelpers {
  constructor(private page: Page) {}

  // Canvas要素のサイズ
  private readonly CANVAS_WIDTH = 360;
  private readonly CANVAS_HEIGHT = 640;

  /**
   * ゲームが読み込まれるまで待機
   */
  async waitForGameLoad() {
    // ゲームコンテナが表示されるまで待機
    await this.page.waitForSelector('#game-container', { state: 'visible' });

    // Canvas要素が表示されるまで待機
    await this.page.waitForSelector('canvas', { state: 'visible' });

    // ゲームの初期化を待機
    await this.page.waitForTimeout(1500);
  }

  /**
   * Canvas要素を取得
   */
  async getCanvas() {
    return this.page.locator('canvas');
  }

  /**
   * Canvas内の座標をクリック（中央を基準）
   */
  async clickCanvasCenter(offsetX: number = 0, offsetY: number = 0) {
    const canvas = await this.getCanvas();
    const box = await canvas.boundingBox();

    if (!box) {
      throw new Error('Canvas not found');
    }

    // Canvas表示サイズの中央を計算
    const centerX = box.x + box.width / 2 + offsetX;
    const centerY = box.y + box.height / 2 + offsetY;

    await this.page.mouse.click(centerX, centerY);
  }

  /**
   * PLAYボタンをクリック（画面中央）
   */
  async clickPlayButton() {
    await this.clickCanvasCenter(0, 0);
    await this.page.waitForTimeout(500);
  }

  /**
   * ゲームが開始されるまで待機
   */
  async waitForGameStart() {
    // ゲームの画面遷移を待機（タイトル画面からゲームプレイ画面へ）
    await this.page.waitForTimeout(2000);
  }

  /**
   * 遊び方ボタンをクリック（画面中央やや下）
   */
  async clickHowToPlayButton() {
    await this.clickCanvasCenter(0, 80);
    await this.page.waitForTimeout(500);
  }

  /**
   * SETTINGボタンをクリック（画面中央更に下）
   */
  async clickSettingButton() {
    await this.clickCanvasCenter(0, 160);
    await this.page.waitForTimeout(500);
  }

  /**
   * ゲーム中に画面をタップ（ジャンプやダッシュ）
   */
  async tapGame() {
    await this.clickCanvasCenter();
    await this.page.waitForTimeout(100);
  }

  /**
   * 連続タップを実行
   */
  async multiTap(count: number, intervalMs: number = 200) {
    for (let i = 0; i < count; i++) {
      await this.tapGame();
      await this.page.waitForTimeout(intervalMs);
    }
  }

  /**
   * スワイプ操作を実行（Canvas内）
   */
  async swipe(offsetStartX: number, offsetStartY: number, offsetEndX: number, offsetEndY: number, durationMs: number = 300) {
    const canvas = await this.getCanvas();
    const box = await canvas.boundingBox();

    if (!box) {
      throw new Error('Canvas not found');
    }

    const centerX = box.x + box.width / 2;
    const centerY = box.y + box.height / 2;

    const startX = centerX + offsetStartX;
    const startY = centerY + offsetStartY;
    const endX = centerX + offsetEndX;
    const endY = centerY + offsetEndY;

    await this.page.mouse.move(startX, startY);
    await this.page.mouse.down();

    // スムーズなスワイプのために複数のポイントを経由
    const steps = 10;
    const deltaX = (endX - startX) / steps;
    const deltaY = (endY - startY) / steps;
    const stepDuration = durationMs / steps;

    for (let i = 1; i <= steps; i++) {
      await this.page.mouse.move(
        startX + deltaX * i,
        startY + deltaY * i
      );
      await this.page.waitForTimeout(stepDuration);
    }

    await this.page.mouse.up();
  }

  /**
   * スクリーンショットを撮影（デバッグ用）
   */
  async takeScreenshot(name: string) {
    await this.page.screenshot({
      path: `test-results/${name}-${Date.now()}.png`,
      fullPage: true
    });
  }

  /**
   * ページタイトルを確認
   */
  async verifyTitle() {
    await expect(this.page).toHaveTitle(/Tap Dash Hero/i);
  }

  /**
   * Canvasが表示されていることを確認
   */
  async verifyCanvasVisible() {
    const canvas = await this.getCanvas();
    await expect(canvas).toBeVisible();
  }

  /**
   * ゲームの内部状態を取得
   */
  async getGameState() {
    return await this.page.evaluate(() => {
      // @ts-ignore - gameはグローバル変数
      if (typeof game === 'undefined') {
        return null;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene || !activeScene.children) {
        return null;
      }

      const children = activeScene.children.list || [];

      return {
        player: children.find((child: any) => child.texture?.key === 'player') || null,
        enemies: children.filter((child: any) => child.texture?.key?.includes('enemy')) || [],
        allObjects: children.map((child: any) => ({
          type: child.type,
          texture: child.texture?.key,
          x: child.x,
          y: child.y,
          active: child.active,
          visible: child.visible,
        })),
      };
    });
  }

  /**
   * 最も近い敵の位置を取得
   */
  async getNearestEnemy() {
    const gameState = await this.getGameState();

    if (!gameState || !gameState.player || gameState.enemies.length === 0) {
      return null;
    }

    const player = gameState.player;
    const enemies = gameState.enemies;

    // プレイヤーから最も近い敵を見つける
    let nearestEnemy = enemies[0];
    let minDistance = Math.sqrt(
      Math.pow(player.x - nearestEnemy.x, 2) +
      Math.pow(player.y - nearestEnemy.y, 2)
    );

    for (let i = 1; i < enemies.length; i++) {
      const enemy = enemies[i];
      const distance = Math.sqrt(
        Math.pow(player.x - enemy.x, 2) +
        Math.pow(player.y - enemy.y, 2)
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearestEnemy = enemy;
      }
    }

    return nearestEnemy;
  }

  /**
   * 最も近い敵の方向にタップ
   */
  async tapTowardsNearestEnemy() {
    const gameState = await this.getGameState();

    if (!gameState || !gameState.player) {
      throw new Error('ゲーム状態を取得できません');
    }

    const enemy = await this.getNearestEnemy();

    if (!enemy) {
      // 敵がいない場合は画面中央をタップ
      await this.tapGame();
      return;
    }

    const player = gameState.player;

    // プレイヤーから敵への方向ベクトルを計算
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;

    // Canvas上の位置に変換（プレイヤー位置をベースに計算）
    // 敵の方向にタップ（プレイヤーから敵への方向）
    const offsetX = dx > 0 ? 100 : -100; // 右か左か
    const offsetY = dy > 0 ? 100 : -100; // 下か上か

    await this.clickCanvasCenter(offsetX, offsetY);
    await this.page.waitForTimeout(100);
  }

  /**
   * 敵の数を取得
   */
  async getEnemyCount() {
    const gameState = await this.getGameState();
    return gameState?.enemies.length || 0;
  }

  /**
   * 現在のスコアを取得
   */
  async getScore() {
    return await this.page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') {
        return null;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene) {
        return null;
      }

      // スコアはシーンのデータに保存されている可能性が高い
      return activeScene.score || activeScene.data?.get('score') || 0;
    });
  }

  /**
   * 画面上のテキストからスコアを読み取る（フォールバック）
   */
  async getScoreFromUI() {
    return await this.page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') {
        return null;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene || !activeScene.children) {
        return null;
      }

      // テキストオブジェクトからスコアを探す
      const textObjects = activeScene.children.list?.filter((child: any) => child.type === 'Text') || [];

      for (const textObj of textObjects) {
        const text = textObj.text || '';
        // "Score: 20" のような形式を探す
        const scoreMatch = text.match(/Score:\s*(\d+)/i);
        if (scoreMatch) {
          return parseInt(scoreMatch[1], 10);
        }
      }

      return null;
    });
  }

  /**
   * 現在のコンボ数を取得
   */
  async getCombo() {
    return await this.page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') {
        return null;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene || !activeScene.children) {
        return null;
      }

      // テキストオブジェクトからコンボを探す
      const textObjects = activeScene.children.list?.filter((child: any) => child.type === 'Text') || [];

      for (const textObj of textObjects) {
        const text = textObj.text || '';
        // "Combo: x2" のような形式を探す
        const comboMatch = text.match(/Combo:\s*x(\d+)/i);
        if (comboMatch) {
          return parseInt(comboMatch[1], 10);
        }
      }

      return null;
    });
  }

  /**
   * スコアが変化するまで待機
   */
  async waitForScoreChange(initialScore: number, timeoutMs: number = 5000) {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const currentScore = await this.getScoreFromUI();

      if (currentScore !== null && currentScore !== initialScore) {
        return currentScore;
      }

      await this.page.waitForTimeout(100);
    }

    throw new Error(`スコアが${timeoutMs}ms以内に変化しませんでした`);
  }

  /**
   * ゲームオーバー状態かどうかを確認
   */
  async isGameOver() {
    return await this.page.evaluate(() => {
      // @ts-ignore
      if (typeof game === 'undefined') {
        return false;
      }

      // @ts-ignore
      const activeScene = game.scene.scenes?.find((s: any) => s.scene?.isActive?.());

      if (!activeScene || !activeScene.children) {
        return false;
      }

      // テキストオブジェクトから"GAME OVER"を探す
      const textObjects = activeScene.children.list?.filter((child: any) => child.type === 'Text') || [];

      for (const textObj of textObjects) {
        const text = textObj.text || '';
        if (text.includes('GAME OVER') || text.includes('Game Over')) {
          return true;
        }
      }

      return false;
    });
  }

  /**
   * ゲームオーバーになるまで待機
   */
  async waitForGameOver(timeoutMs: number = 30000) {
    const startTime = Date.now();

    while (Date.now() - startTime < timeoutMs) {
      const isGameOver = await this.isGameOver();

      if (isGameOver) {
        return true;
      }

      await this.page.waitForTimeout(500);
    }

    throw new Error(`${timeoutMs}ms以内にゲームオーバーになりませんでした`);
  }

  /**
   * 敵の種類を取得
   */
  async getEnemyTypes() {
    const gameState = await this.getGameState();

    if (!gameState || gameState.enemies.length === 0) {
      return [];
    }

    // 敵のテクスチャキーから種類を抽出
    const types = new Set<string>();
    gameState.enemies.forEach((enemy: any) => {
      if (enemy.texture?.key) {
        types.add(enemy.texture.key);
      }
    });

    return Array.from(types);
  }

  /**
   * 特定の種類の敵の数を取得
   */
  async getEnemyCountByType(type: string) {
    const gameState = await this.getGameState();

    if (!gameState || gameState.enemies.length === 0) {
      return 0;
    }

    return gameState.enemies.filter((enemy: any) => enemy.texture?.key === type).length;
  }
}
