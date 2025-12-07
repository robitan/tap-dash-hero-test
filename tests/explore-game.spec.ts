import { test, expect } from '@playwright/test';

test.describe('Tap Dash Hero の構造を探索', () => {
  test('ゲームの構造を調査', async ({ page }) => {
    await page.goto('/');

    // ページが読み込まれるまで待機
    await page.waitForTimeout(2000);

    // スクリーンショットを撮影
    await page.screenshot({ path: 'test-results/game-initial.png', fullPage: true });

    // ページの基本情報を取得
    const pageInfo = await page.evaluate(() => {
      const info: any = {
        title: document.title,
        url: window.location.href,
        canvases: [],
        buttons: [],
        allIds: [],
        allClasses: new Set<string>(),
        bodyContent: document.body.innerHTML.substring(0, 1000) // 最初の1000文字
      };

      // Canvas要素
      document.querySelectorAll('canvas').forEach((canvas: any) => {
        info.canvases.push({
          id: canvas.id || null,
          className: canvas.className || null,
          width: canvas.width,
          height: canvas.height
        });
      });

      // ボタン要素
      document.querySelectorAll('button').forEach((btn: any) => {
        info.buttons.push({
          id: btn.id || null,
          className: btn.className || null,
          text: btn.textContent?.trim()
        });
      });

      // ID属性
      document.querySelectorAll('[id]').forEach((el: any) => {
        info.allIds.push({
          id: el.id,
          tag: el.tagName.toLowerCase()
        });
      });

      // Class属性（重複なし）
      document.querySelectorAll('[class]').forEach((el: any) => {
        if (el.className && typeof el.className === 'string') {
          el.className.split(' ').forEach((cls: string) => {
            if (cls.trim()) info.allClasses.add(cls.trim());
          });
        }
      });

      info.allClasses = Array.from(info.allClasses);
      return info;
    });

    // 情報をコンソールに出力
    console.log('=== Page Title ===');
    console.log(pageInfo.title);

    console.log('\n=== Canvas Elements ===');
    console.log(JSON.stringify(pageInfo.canvases, null, 2));

    console.log('\n=== Buttons ===');
    console.log(JSON.stringify(pageInfo.buttons, null, 2));

    console.log('\n=== All IDs (first 20) ===');
    console.log(JSON.stringify(pageInfo.allIds.slice(0, 20), null, 2));

    console.log('\n=== All Classes (first 30) ===');
    console.log(JSON.stringify(pageInfo.allClasses.slice(0, 30), null, 2));

    console.log('\n=== Body Content Preview ===');
    console.log(pageInfo.bodyContent);

    // 5秒待ってゲームが動き出すのを確認
    await page.waitForTimeout(5000);
    await page.screenshot({ path: 'test-results/game-after-5sec.png', fullPage: true });

    // このテストは常に成功させる（探索目的なので）
    expect(true).toBe(true);
  });
});
