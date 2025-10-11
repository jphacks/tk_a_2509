import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const BACKEND_PORT = 8080; 

export default defineConfig({
  plugins: [react()],
  server: {
    // Viteサーバーが外部からの接続を受け付けるための設定（以前追加済み）
    host: true, 
    
    // ★★★ APIリクエストをバックエンドに転送するプロキシ設定 ★★★
    proxy: {
      '/api': {
        target: `http://localhost:${BACKEND_PORT}`,
        changeOrigin: true, // ホストヘッダーをターゲットURLに変更する
        // rewrite: (path) => path.replace(/^\/api/, ''), // /apiを削除する場合 (今回は残す)
      },
    },
  },
});