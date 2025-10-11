const axios = require('axios');

// テスト用のuser_id（存在するユーザー）
const existingUserId = "01f4a618-da15-4e7e-a8e4-08ff09c40456";

// テスト用のuser_id（存在しないユーザー）
const nonExistingUserId = "00000000-0000-0000-0000-000000000000";

async function testUserFeedEndpoint(userId, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/users/{user_id}/feed endpoint...');
    console.log('User ID:', userId);
    
    const response = await axios.get(`http://localhost:8080/api/users/${userId}/feed`, {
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
  console.log('Then run: node test-user-feed.js');
  console.log('');
  console.log('Note: Update the existingUserId with a real user ID from your database.');
  console.log('');
  
  // 存在するユーザーの投稿一覧を取得するテスト
  await testUserFeedEndpoint(existingUserId, 'Test 1: Get feed for existing user');
  
  // 存在しないユーザーの投稿一覧を取得するテスト
  await testUserFeedEndpoint(nonExistingUserId, 'Test 2: Get feed for non-existing user');
}

// テスト実行
runAllTests();
