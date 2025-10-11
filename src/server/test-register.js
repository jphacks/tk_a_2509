const axios = require('axios');

// テスト用のリクエストデータ
const testData = {
  name: "佐藤家",
  user_name: "sato_miyuki",
  role: "mother",
  family_id: "PJGN9T",
  icon_emoji: "👩"
};

async function testRegisterEndpoint() {
  try {
    console.log('Testing /api/auth/register endpoint...');
    console.log('Request data:', testData);
    
    const response = await axios.post('http://localhost:8080/api/auth/register', testData, {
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

// サーバーが起動していることを確認してからテストを実行
console.log('Make sure the server is running on port 8080 before running this test.');
console.log('Run: npm start (in the server directory)');
console.log('Then run: node test-register.js');
console.log('');

// テスト実行
testRegisterEndpoint();
