const axios = require('axios');

// テスト用のfamily_id（存在するファミリー）
const existingFamilyId = "PJGN9T";

// テスト用のfamily_id（存在しないファミリー）
const nonExistingFamilyId = "NONEXISTENT123";

async function testFamiliesEndpoint(familyId, testName) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log('Testing /api/families/{family_id} endpoint...');
    console.log('Family ID:', familyId);
    
    const response = await axios.get(`http://localhost:8080/api/families/${familyId}`, {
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
  console.log('Then run: node test-families.js');
  console.log('');
  console.log('Note: Update the existingFamilyId with a real family ID from your database.');
  console.log('');
  
  // 存在するファミリーのメンバー一覧を取得するテスト
  await testFamiliesEndpoint(existingFamilyId, 'Test 1: Get members of existing family');
  
  // 存在しないファミリーのメンバー一覧を取得するテスト
  await testFamiliesEndpoint(nonExistingFamilyId, 'Test 2: Get members of non-existing family');
}

// テスト実行
runAllTests();
