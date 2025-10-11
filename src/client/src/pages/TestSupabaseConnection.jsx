import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabaseClient'; // 作成したクライアントファイルをインポート

function TestConnection() {
  const [testResult, setTestResult] = useState('接続テストを実行中...');

  useEffect(() => {
    async function runTest() {
      try {
        // 1. データベースへのクエリ実行
        // 作成した test_connection テーブルから全データを取得
        const { data, error } = await supabase
          .from('test_connection') 
          .select('message'); 

        if (error) {
          // データベース接続URLやAPIキー、またはRLS設定の問題でエラー
          setTestResult(`❌ データベース接続エラー: ${error.message}`);
        } else {
          // 接続成功！
          setTestResult(`✅ 接続成功！ Supabaseから ${data.length} 件のデータを受信しました。`);
        }
      } catch (e) {
        // ネットワークやクライアント初期化のエラー
        setTestResult(`致命的なエラー: ${e.message}`);
      }
    }
    
    runTest();
  }, []);

  return (
    <div style={{ padding: '20px', border: '1px solid gray' }}>
      <h3>Supabase接続テスト結果</h3>
      <p>{testResult}</p>
    </div>
  );
}

export default TestConnection;