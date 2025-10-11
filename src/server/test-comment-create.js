const axios = require('axios');

// テスト用のリクエストデータ（有効な投稿IDとユーザーIDでコメント）
const testDataValid = {
  user_id: "01f4a618-da15-4e7e-a8e4-08ff09c40456", // 有効なユーザーID
  text: "素晴らしい投稿ですね！とても楽しく読ませていただきました。"
};

// テスト用のリクエストデータ（存在しない投稿IDでコメント）
const testDataInvalidPost = {
  user_id: "01f4a618-da15-4e7e-a8e4-08ff09c40456", // 有効なユーザーID
  text: "このコメントは失敗するはずです。"
};

// テスト用のリクエストデータ（存在しないユーザーIDでコメント）
const testDataInvalidUser = {
  user_id: "00000000-0000-0000-0000-000000000000", // 存在しないユーザーID
  text: "このコメントは失敗するはずです。"
};

// テスト用の投稿ID（実際の投稿IDに置き換えてください）
const validPostId = "674dffff-13ac-4cb9-bd54-e855ea563030";
const invalidPostId = "00000000-0000-0000-0000-000000000000";

async function testCommentCreateEndpoint(postId, testData, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts/{post_id}/comments endpoint...');
    console.log('Post ID:', postId);
    console.log('Request data:', testData);
    
    const response = await axios.post(`http://localhost:8080/api/posts/${postId}/comments`, testData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    if (error.response) {
      console.error('Error response:', error.response.status, error.response.data);
    } else {
      console.error('Error:', error.message);
    }
  }
}

async function runAllTests() {
  console.log('Make sure the server is running on port 8080 before running this test.');
  console.log('Run: npm start (in the server directory)');
  console.log('Then run: node test-comment-create.js');
  console.log('');
  console.log('Note: Update the validPostId with a real post ID from your database.');
  console.log('');
  
  // 有効な投稿IDとユーザーIDでコメント作成するテスト
  await testCommentCreateEndpoint(validPostId, testDataValid, 'Test 1: Create comment with valid post and user');
  
  // 存在しない投稿IDでコメント作成するテスト
  await testCommentCreateEndpoint(invalidPostId, testDataInvalidPost, 'Test 2: Create comment with invalid post');
  
  // 存在しないユーザーIDでコメント作成するテスト
  await testCommentCreateEndpoint(validPostId, testDataInvalidUser, 'Test 3: Create comment with invalid user');
}

// テスト実行
runAllTests();
