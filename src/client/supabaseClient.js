import { createClient } from '@supabase/supabase-js';

// 環境変数からキーを取得（Viteの環境変数システムを使用）
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY;

// デバッグ用：環境変数の値を確認
console.log('VITE_SUPABASE_URL:', supabaseUrl);
console.log('VITE_SUPABASE_ANON_KEY:', supabaseAnonKey);

// 環境変数が設定されていない場合のエラーハンドリング
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase環境変数が設定されていません。.envファイルにVITE_SUPABASE_URLとVITE_SUPABASE_ANON_KEYを設定してください。');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey); 