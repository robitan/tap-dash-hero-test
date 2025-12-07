import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for tap dash game testing
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  // テストディレクトリ
  testDir: './tests',

  // テストファイルのパターン
  testMatch: '**/*.spec.ts',

  // 並列実行するワーカー数
  fullyParallel: true,

  // CI環境でのみfailOnFlakeを有効化
  forbidOnly: !!process.env.CI,

  // リトライ回数（CI環境では2回、ローカルでは0回）
  retries: process.env.CI ? 2 : 0,

  // 並列実行するワーカー数（CI環境では1、ローカルではCPUコア数の半分）
  workers: process.env.CI ? 1 : undefined,

  // レポート設定
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],

  // 共通設定
  use: {
    // ベースURL（環境変数から取得、デフォルトはゲームコンテナ）
    // Docker内: http://tap-dash-hero-app-1:8080
    // ローカル: http://localhost:8080
    baseURL: process.env.BASE_URL || 'http://tap-dash-hero-app-1:8080',

    // トレースを失敗時のみ記録
    trace: 'on-first-retry',

    // スクリーンショットを失敗時のみ撮影
    screenshot: 'only-on-failure',

    // ビデオを失敗時のみ記録
    video: 'retain-on-failure',

    // アクションのタイムアウト
    actionTimeout: 10000,

    // ナビゲーションのタイムアウト
    navigationTimeout: 30000,
  },

  // プロジェクト設定（ブラウザ別）
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 720 },
      },
    },

    // モバイルテスト用（必要に応じてコメントアウト解除）
    // {
    //   name: 'mobile-chrome',
    //   use: {
    //     ...devices['Pixel 5'],
    //   },
    // },

    // {
    //   name: 'mobile-safari',
    //   use: {
    //     ...devices['iPhone 13'],
    //   },
    // },
  ],

  // ローカル開発サーバーの設定（必要に応じて設定）
  // webServer: {
  //   command: 'npm run dev',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120000,
  // },
});
