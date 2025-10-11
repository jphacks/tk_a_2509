const axios = require('axios');

// テスト用のリクエストデータ（既存のファミリーに参加）
const testDataExisting = {
  user_name: "sato_hanako",
  role: "daughter",
  family_id: "PJGN9T", // 既存のファミリーID
  icon_emoji: "👧"
};

// テスト用のリクエストデータ（存在しないファミリーに参加）
const testDataNonExisting = {
  user_name: "nonexistent_user",
  role: "son",
  family_id: "NONEXISTENT123", // 存在しないファミリーID
  icon_emoji: "👦"
};

async function testJoinEndpoint(testData, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/auth/join endpoint...');
    console.log('Request data:', testData);
    
    const response = await axios.post('http://localhost:8080/api/auth/join', testData, {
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
  console.log('Then run: node test-join.js');
  console.log('');
  
  // 既存のファミリーに参加するテスト
  await testJoinEndpoint(testDataExisting, 'Test 1: Join existing family');
  
  // 存在しないファミリーに参加するテスト
  await testJoinEndpoint(testDataNonExisting, 'Test 2: Join non-existing family');
}

// テスト実行
runAllTests();
