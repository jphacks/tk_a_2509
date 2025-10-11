const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

// 環境変数からSupabaseの設定を取得
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

// デバッグ用：環境変数の値を確認
console.log('SUPABASE_URL:', supabaseUrl ? '設定済み' : '未設定');
console.log('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '設定済み' : '未設定');

// 環境変数が設定されていない場合のエラーハンドリング
if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Supabase環境変数が設定されていません。.envファイルにSUPABASE_URLとSUPABASE_SERVICE_ROLE_KEYを設定してください。');
}

// Supabaseクライアントを作成（サービスロールキーを使用）
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

module.exports = supabase;
