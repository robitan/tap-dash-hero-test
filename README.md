# Tap Dash Game - テスト自動化

Tap Dash Game のリグレッションテストを Playwright で自動化するためのリポジトリです。

## 📋 必要な環境

### ローカル環境

- Node.js 18 以上
- npm

### Docker 環境

- Docker
- Docker Compose

## 🐳 Docker 環境での実行（推奨）

Docker 環境を使うと、環境構築が不要でどこでも同じようにテストを実行できます。

### 基本的な実行

```bash
# テストを実行
docker compose up

# バックグラウンドで実行
docker compose up -d

# Playwright UI Modeを起動（ブラウザでGUI表示）
docker compose up playwright-ui
# その後、ブラウザで http://localhost:9323 にアクセス

# ログを確認
docker compose logs -f

# コンテナを停止
docker compose down
```

### カスタム URL でテストを実行

```bash
# 環境変数でベースURLを指定
BASE_URL=https://example.com docker compose up

# または .env ファイルを作成
echo "BASE_URL=https://example.com" > .env
docker compose up
```

### 特定のコマンドを実行

```bash
# 特定のテストファイルのみ実行
docker compose run --rm playwright-tests npm test tests/gameplay/

# レポートを生成
docker compose run --rm playwright-tests npm run test:report
```

### npm scripts を使った簡単実行

```bash
# 通常のテスト実行
npm run docker:test

# Playwright UI Mode起動（推奨）
npm run docker:ui

# その後、ブラウザで http://localhost:9323 にアクセス
```

### イメージの再ビルド

依存関係を更新した後など、イメージを再ビルドする場合：

```bash
docker compose build --no-cache
docker compose up
```

### テスト結果の確認

テスト結果は自動的にホストマシンにマウントされます：

- `./test-results/`: JSON レポートとスクリーンショット
- `./playwright-report/`: HTML レポート

HTML レポートをブラウザで開く：

```bash
open playwright-report/index.html  # macOS
xdg-open playwright-report/index.html  # Linux
start playwright-report/index.html  # Windows
```

## 🚀 ローカル環境でのセットアップ

```bash
# 依存関係のインストール
npm install

# Playwrightブラウザのインストール（初回のみ）
npx playwright install chromium
```

## 🧪 テストの実行

### 基本的な実行

```bash
# すべてのテストを実行
npm test

# ヘッドレスモードで実行（デフォルト）
npm test

# ブラウザを表示して実行
npm run test:headed

# UIモードで実行（インタラクティブ）
npm run test:ui
```

### デバッグ

```bash
# デバッグモードで実行
npm run test:debug

# Playwrightのコードジェネレーター（操作の記録）
npm run test:codegen
```

### レポートの確認

```bash
# HTMLレポートを開く
npm run test:report
```

## 📁 ディレクトリ構成

```
tap-dash-hero-test/
├── tests/
│   ├── gameplay/          # ゲームプレイ関連のテスト
│   │   └── basic-gameplay.spec.ts
│   ├── ui/                # UI要素のテスト
│   │   └── ui-elements.spec.ts
│   ├── performance/       # パフォーマンステスト
│   │   └── load-performance.spec.ts
│   ├── fixtures/          # テストフィクスチャ
│   │   └── test-fixtures.ts
│   └── helpers/           # ヘルパー関数
│       └── game-helpers.ts
├── playwright.config.ts   # Playwright設定ファイル
├── package.json
└── README.md
```

## 🔧 設定のカスタマイズ

### ベース URL の変更

環境変数でテスト対象の URL を指定できます：

```bash
BASE_URL=https://example.com npm test
```

または、`playwright.config.ts` のデフォルト値を変更してください。

### ブラウザの追加

`playwright.config.ts` の `projects` セクションでテスト対象のブラウザを追加できます：

```typescript
projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit', use: { ...devices['Desktop Safari'] } },
],
```

## 📝 テストの書き方

### 基本的なテスト

```typescript
import { test, expect } from "../fixtures/test-fixtures";

test.describe("テストグループ名", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("テストケース名", async ({ page, gameHelpers }) => {
    await gameHelpers.waitForGameLoad();

    // テストコードを記述
    const canvas = page.locator("canvas");
    await expect(canvas).toBeVisible();
  });
});
```

### GameHelpers の活用

`gameHelpers` には以下のメソッドが用意されています：

- `waitForGameLoad()`: ゲームの読み込み完了を待機
- `tap(x, y)`: タップ操作
- `multiTap(x, y, count, intervalMs)`: 連続タップ
- `swipe(startX, startY, endX, endY, durationMs)`: スワイプ操作
- `getScore()`: スコアの取得
- `isGameOver()`: ゲームオーバー状態の確認
- `takeDebugScreenshot(name)`: デバッグ用スクリーンショット撮影

## 🎯 テストカテゴリ

### Gameplay テスト

ゲームの基本的な動作を検証：

- タップ/スワイプ操作
- ゲームロジック
- スコア計算

### UI テスト

ユーザーインターフェースを検証：

- 要素の表示/非表示
- レスポンシブデザイン
- レイアウト

### Performance テスト

パフォーマンスを検証：

- 読み込み時間
- メモリ使用量
- フレームレート

## 🔄 CI/CD 統合

### Docker 版（推奨）

```yaml
# GitHub Actions の例
- name: Run tests with Docker
  run: |
    docker compose run --rm \
      -e BASE_URL=https://your-game-url.com \
      playwright-tests npm test

- name: Upload test results
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

### ローカル環境版

```yaml
# GitHub Actions の例
- name: Install dependencies
  run: npm install

- name: Install Playwright browsers
  run: npx playwright install chromium

- name: Run tests
  run: npm test
  env:
    CI: true
    BASE_URL: https://your-game-url.com
```

## 📊 レポート

テスト実行後、以下のレポートが生成されます：

- `playwright-report/`: HTML レポート
- `test-results/`: JSON レポートとスクリーンショット
- ビデオと失敗時のトレースファイル

## ❓ トラブルシューティング

### テストが失敗する

1. ゲームの URL が正しいか確認
2. `playwright.config.ts` のセレクタが実際のゲームと一致しているか確認
3. デバッグモードで実行して詳細を確認
   - Docker: `docker compose run --rm playwright-tests npm run test:debug`
   - ローカル: `npm run test:debug`

### ブラウザが起動しない

**Docker 環境の場合：**

```bash
# イメージを再ビルド
docker compose build --no-cache
```

**ローカル環境の場合：**

```bash
# ブラウザを再インストール
npx playwright install --force chromium
```

### Docker コンテナのメモリ不足

Chromium の実行には十分なメモリが必要です。Docker Desktop の設定でメモリを増やしてください：

- メモリ: 最低 4GB、推奨 8GB 以上
- スワップ: 2GB 以上

## 📚 参考資料

- [Playwright 公式ドキュメント](https://playwright.dev/)
- [Playwright ベストプラクティス](https://playwright.dev/docs/best-practices)
