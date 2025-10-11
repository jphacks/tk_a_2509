import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // ⭐ ここにプロキシ設定を追加します
  server: {
    // APIリクエストをバックエンドサーバーに転送するためのプロキシ設定
    proxy: {
      // /api で始まるすべてのリクエストをターゲットURLに転送する
      // バックエンドAPIが http://localhost:8080 で実行されていると仮定します。
      '/api': {
        target: 'http://localhost:8080', // ⭐ APIサーバーのURLに変更してください
        changeOrigin: true, // ホストヘッダーをターゲットURLに合わせる
        // rewrite: (path) => path.replace(/^\/api/, ''), // もしバックエンドが /api を含まないルートでAPIを提供しているなら有効にする
      },
    },
  },
});
