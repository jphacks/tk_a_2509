const axios = require('axios');

// テスト用のリクエストデータ（有効なユーザーIDで投稿）
const testDataValidUser = {
  user_id: "01f4a618-da15-4e7e-a8e4-08ff09c40456", // 有効なユーザーID（実際のIDに置き換えてください）
  text: "今日は家族でピクニックに行きました！とても楽しかったです。",
  image_url: "https://snoyoheyapbfebefurzv.supabase.co/storage/v1/object/public/post_image/picnic.jpg"
};

// テスト用のリクエストデータ（画像なしの投稿）
const testDataNoImage = {
  user_id: "970d3e66-7927-44ec-aae3-4cd18b2e2c2f", // 有効なユーザーID（実際のIDに置き換えてください）
  text: "今日の夕飯はカレーでした。美味しかった！"
};

// テスト用のリクエストデータ（存在しないユーザーIDで投稿）
const testDataInvalidUser = {
  user_id: "00000000-0000-0000-0000-000000000000", // 存在しないユーザーID
  text: "この投稿は失敗するはずです。",
  image_url: "https://snoyoheyapbfebefurzv.supabase.co/storage/v1/object/public/post_image/picnic.jpg"
};

async function testPostsEndpoint(testData, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts endpoint...');
    console.log('Request data:', testData);
    
    const response = await axios.post('http://localhost:8080/api/posts', testData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('Response status:', response.status);
    console.log('Response data:', response.data);
    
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
  console.log('Then run: node test-posts.js');
  console.log('');
  console.log('Note: Update the user_id in testDataValidUser and testDataNoImage with a real user ID from your database.');
  console.log('');
  
  // 有効なユーザーIDで投稿するテスト
  await testPostsEndpoint(testDataValidUser, 'Test 1: Create post with valid user (with image)');
  
  // 画像なしで投稿するテスト
  await testPostsEndpoint(testDataNoImage, 'Test 2: Create post with valid user (no image)');
  
  // 存在しないユーザーIDで投稿するテスト
  await testPostsEndpoint(testDataInvalidUser, 'Test 3: Create post with invalid user');
}

// テスト実行
runAllTests();
