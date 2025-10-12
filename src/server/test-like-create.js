const axios = require('axios');

// テスト用のリクエストデータ（有効なユーザーIDでいいね）
const testDataValid = {
  user_id: "01f4a618-da15-4e7e-a8e4-08ff09c40456" // 有効なユーザーID
};

// テスト用のリクエストデータ（存在しないユーザーIDでいいね）
const testDataInvalidUser = {
  user_id: "00000000-0000-0000-0000-000000000000" // 存在しないユーザーID
};

// テスト用の投稿ID（実際の投稿IDに置き換えてください）
const validPostId = "e44a6b5b-ebdb-4b84-90ab-d2d52486d691"; // 実際の投稿IDに置き換えてください
const invalidPostId = "00000000-0000-0000-0000-000000000000";

async function testLikeCreateEndpoint(postId, testData, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts/{post_id}/likes endpoint...');
    console.log('Post ID:', postId);
    console.log('Request data:', testData);
    
    const response = await axios.post(`http://localhost:8080/api/posts/${postId}/likes`, testData, {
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
  console.log('Then run: node test-like-create.js');
  console.log('');
  console.log('Note: Update the validPostId with a real post ID from your database.');
  console.log('');
  
  // 有効な投稿IDとユーザーIDでいいね作成するテスト
  await testLikeCreateEndpoint(validPostId, testDataValid, 'Test 1: Create like with valid post and user');
  
  // 存在しない投稿IDでいいね作成するテスト
  await testLikeCreateEndpoint(invalidPostId, testDataValid, 'Test 2: Create like with invalid post');
  
  // 存在しないユーザーIDでいいね作成するテスト
  await testLikeCreateEndpoint(validPostId, testDataInvalidUser, 'Test 3: Create like with invalid user');
  
  // 同じユーザーで再度いいね作成するテスト（重複チェック）
  await testLikeCreateEndpoint(validPostId, testDataValid, 'Test 4: Create like again with same user (should fail)');
}

// テスト実行
runAllTests();
