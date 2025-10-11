const axios = require('axios');

async function testPostsFeedEndpoint(params, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/posts endpoint...');
    console.log('Parameters:', params);
    
    const queryString = new URLSearchParams(params).toString();
    const url = `http://localhost:8080/api/posts${queryString ? '?' + queryString : ''}`;
    
    console.log('Request URL:', url);
    
    const response = await axios.get(url, {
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
  console.log('Then run: node test-posts-feed.js');
  console.log('');
  
  // デフォルトパラメータでテスト
  await testPostsFeedEndpoint({}, 'Test 1: Get posts with default parameters');
  
  // カスタムパラメータでテスト
  await testPostsFeedEndpoint({ limit: 5, offset: 0 }, 'Test 2: Get posts with limit=5, offset=0');
  
  // 2ページ目をテスト
  await testPostsFeedEndpoint({ limit: 3, offset: 2 }, 'Test 3: Get posts with limit=3, offset=2');
  
  // 無効なパラメータでテスト
  await testPostsFeedEndpoint({ limit: 150, offset: 0 }, 'Test 4: Get posts with invalid limit (>100)');
  
  // 無効なoffsetでテスト
  await testPostsFeedEndpoint({ limit: 10, offset: -1 }, 'Test 5: Get posts with invalid offset (<0)');
}

// テスト実行
runAllTests();
