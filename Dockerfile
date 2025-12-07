# Playwright公式イメージを使用（最新バージョン）
FROM mcr.microsoft.com/playwright:v1.57.0-jammy

# 作業ディレクトリを設定
WORKDIR /app

# package.jsonとpackage-lock.jsonをコピー
COPY package*.json ./

# 依存関係をインストール
RUN npm ci

# アプリケーションのソースをコピー
COPY . .

# テスト結果とレポートを保存するディレクトリを作成
RUN mkdir -p test-results playwright-report

# デフォルトコマンドはテスト実行
CMD ["npm", "test"]
