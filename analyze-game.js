const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    await page.goto('http://localhost:8080');
    await page.waitForTimeout(2000); // ゲームの読み込みを待つ

    // ページタイトルを取得
    const title = await page.title();
    console.log('=== Page Title ===');
    console.log(title);

    // HTML構造を取得
    const bodyHTML = await page.evaluate(() => {
      // 基本的なHTML構造
      const structure = {
        title: document.title,
        canvases: [],
        buttons: [],
        textElements: [],
        ids: [],
        classes: []
      };

      // Canvas要素
      document.querySelectorAll('canvas').forEach(canvas => {
        structure.canvases.push({
          id: canvas.id,
          className: canvas.className,
          width: canvas.width,
          height: canvas.height
        });
      });

      // ボタン要素
      document.querySelectorAll('button').forEach(btn => {
        structure.buttons.push({
          id: btn.id,
          className: btn.className,
          text: btn.textContent.trim()
        });
      });

      // data-testid属性を持つ要素
      document.querySelectorAll('[data-testid]').forEach(el => {
        structure.textElements.push({
          testId: el.getAttribute('data-testid'),
          tag: el.tagName,
          text: el.textContent.trim()
        });
      });

      // ID属性を持つ要素
      document.querySelectorAll('[id]').forEach(el => {
        structure.ids.push({
          id: el.id,
          tag: el.tagName
        });
      });

      // よく使われるクラス
      const commonClasses = ['score', 'game', 'start', 'menu', 'button', 'lives', 'health'];
      commonClasses.forEach(cls => {
        const elements = document.querySelectorAll(`.${cls}`);
        if (elements.length > 0) {
          structure.classes.push({
            className: cls,
            count: elements.length,
            tags: Array.from(elements).map(el => el.tagName)
          });
        }
      });

      return structure;
    });

    console.log('\n=== Canvas Elements ===');
    console.log(JSON.stringify(bodyHTML.canvases, null, 2));

    console.log('\n=== Buttons ===');
    console.log(JSON.stringify(bodyHTML.buttons, null, 2));

    console.log('\n=== Data-testid Elements ===');
    console.log(JSON.stringify(bodyHTML.textElements, null, 2));

    console.log('\n=== IDs ===');
    console.log(JSON.stringify(bodyHTML.ids, null, 2));

    console.log('\n=== Common Classes ===');
    console.log(JSON.stringify(bodyHTML.classes, null, 2));

    // ページ全体のスクリーンショットを撮影
    await page.screenshot({ path: 'game-screenshot.png', fullPage: true });
    console.log('\n=== Screenshot saved to game-screenshot.png ===');

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await browser.close();
  }
})();
