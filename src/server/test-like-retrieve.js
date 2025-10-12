const axios = require('axios');

// === 設定 ===
// 💡 注意: 実際に存在する投稿IDに置き換えてください。
const validPostId = "e44a6b5b-ebdb-4b84-90ab-d2d52486d691"; 
// 💡 注意: 存在しないUUID形式のIDに置き換えてください。
const invalidPostId = "00000000-0000-0000-0000-000000000000";
const baseUrl = "http://localhost:8080/api/posts";
// ============

/**
 * /api/posts/{post_id}/likes エンドポイントをテストする関数
 * @param {string} postId テストする投稿ID
 * @param {string} testName テスト名
 */
async function testLikeRetrieveEndpoint(postId, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts/{post_id}/likes GET endpoint...');
    console.log('Post ID:', postId);
    
    // 💡 GETリクエストを実行
    const response = await axios.get(`${baseUrl}/${postId}/likes`, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    
    // 成功レスポンスの検証
    const data = response.data.data;
    console.log(`いいねの合計数 (like_count): ${data.like_count}`);
    console.log(`いいねしたユーザー数: ${data.users.length}`);

    if (data.like_count > 0 && data.users && data.users.length > 0) {
        // データが存在する場合、最初のユーザー情報を表示
        console.log('最初のいいねユーザー情報 (User 1):', data.users[0].username, `(${data.users[0].role})`);
    } else {
        console.log('この投稿にはまだいいねがありません。');
    }
    
  } catch (error) {
    console.error('Test FAILED.');
    if (error.response) {
      // サーバーからのエラーレスポンス（例: 404 Not Found, 500 Internal Error）
      console.error('Error response status:', error.response.status);
      console.error('Error message:', error.response.data.message);
    } else {
      // ネットワークエラーなど
      console.error('Error:', error.message);
    }
  }
}

/**
 * 全てのテストを実行する関数
 */
async function runAllTests() {
  console.log('====================================================');
  console.log('     GET /api/posts/{post_id}/likes テスト実行     ');
  console.log('====================================================');
  console.log('Note: Update the validPostId with a real post ID from your database.');
  console.log('');
  
  // Test 1: 有効な投稿IDでいいね！情報を取得するテスト
  await testLikeRetrieveEndpoint(validPostId, 'Test 1: SUCCESS - Get likes for valid post');
  
  // Test 2: 存在しない投稿IDでいいね！情報を取得するテスト
  // 期待値: 404 Not Found エラー
  await testLikeRetrieveEndpoint(invalidPostId, 'Test 2: FAILURE - Get likes for invalid post (Expect 404)');
}

// テスト実行
runAllTests();