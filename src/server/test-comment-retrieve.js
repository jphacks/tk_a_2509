const axios = require('axios');

// テスト用の投稿ID（実際の投稿IDに置き換えてください）
const validPostId = "e44a6b5b-ebdb-4b84-90ab-d2d52486d691"; // 実際の投稿IDに置き換えてください
const invalidPostId = "00000000-0000-0000-0000-000000000000";

async function testCommentRetrieveEndpoint(postId, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts/{post_id}/comments endpoint...');
    console.log('Post ID:', postId);
    
    const response = await axios.get(`http://localhost:8080/api/posts/${postId}/comments`, {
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
  console.log('Then run: node test-comment-retrieve.js');
  console.log('');
  console.log('Note: Update the validPostId with a real post ID from your database.');
  console.log('');
  
  // 有効な投稿IDでコメント一覧を取得するテスト
  await testCommentRetrieveEndpoint(validPostId, 'Test 1: Get comments for valid post');
  
  // 存在しない投稿IDでコメント一覧を取得するテスト
  await testCommentRetrieveEndpoint(invalidPostId, 'Test 2: Get comments for invalid post');
}

// テスト実行
runAllTests();
