const axios = require('axios');

// --- テスト設定 ---
// 💡 サーバーが実行されているポートに合わせて変更してください (例: 3000)
const BASE_URL = 'http://localhost:8080/api'; 
const GENERATE_ENDPOINT = '/game/generate';

// 💡 実行前に、データベースに存在し、25件以上の投稿を持つ family_id に置き換えてください
const VALID_FAMILY_ID = "6GCJEDTL"; 
// 存在しない family_id
const INVALID_FAMILY_ID = "00000000-0000-0000-0000-000000000000"; 
// データ件数が25件未満の family_id (テスト用、存在しない場合は適当なIDで代替)
const LOW_DATA_FAMILY_ID = "PJGN9T"; 

// --- テストケース実行関数 ---
async function testGenerateEndpoint(testData, testName, expectedStatus) {
  try {
    console.log(`\n=== ${testName} ===`);
    console.log(`Testing ${GENERATE_ENDPOINT} endpoint...`);
    console.log('Request data:', testData);
    
    const response = await axios.post(`${BASE_URL}${GENERATE_ENDPOINT}`, testData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log(`✅ Success! Status: ${response.status} (Expected: ${expectedStatus})`);
    
    const board = response.data.data.board;
    
    // JSON形式のチェックとボード数の確認
    const isBoardArray = board && Array.isArray(board);
    const isLengthCorrect = isBoardArray && board.length === 25;
    
    // 💡 修正点: IDの型チェックを '==' で緩める (AIが"1"または1を返すことを許容)
    const isIdStartingAtOne = isBoardArray && (board[0].id == 1); 

    if (isLengthCorrect && isIdStartingAtOne) { 
        console.log(`✅ Validation Passed: Board is an array of 25 elements, starting at ID 1.`);
        
        // 💡 修正点: 検証をパスしたレスポンスの要約を表示
        console.log('\n--- Generated Board Sample (Validated) ---');
        for (let i = 0; i < board.length; i++) {
            // 最初の要素 (ID 1)
            if (i === 0) {
                console.log('Start Mass (ID 1):', board[i]);
            }
            // 最後の要素 (ID 25)
            else if (i === board.length - 1) {
                console.log('Goal Mass (ID 25):', board[i]);
            }
            // その他の要素 (ID 2, 3, ...)
            else {
                // IDはインデックス + 1
                console.log(`Mass ${i + 1}:`, board[i]); 
            }
        }
        console.log('-------------------------------------------\n');
        
    } else if (isLengthCorrect) {
        console.log(`⚠️ Validation Failed: Board length is 25, but ID structure or start index is incorrect (Start ID: ${board[0] ? board[0].id : 'N/A'}).`);
    } else {
        console.log(`⚠️ Validation Failed: Board structure or length incorrect (${board ? board.length : 'N/A'}).`);
    }
    
  } catch (error) {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      const pass = status === expectedStatus;
      
      console.error(`❌ Failure! Status: ${status} (Expected: ${expectedStatus}) - ${pass ? 'PASS (Expected Error)' : 'FAIL'}`);
      console.error('Error response message:', data.message || data.error);
      
      // 💡 500エラーでJSONパースに失敗した場合、生のAI出力を表示
      if (status === 500 && data.raw_ai_output) {
          console.error('\n--- Raw AI Output (Debug Info) ---');
          console.error(data.raw_ai_output);
          console.error('------------------------------------');
      }
      
    } else {
      console.error('Fatal Error:', error.message);
      console.error('-> Ensure server is running and BASE_URL is correct.');
    }
  }
}

// --- 全テスト実行関数 ---
async function runAllTests() {
  console.log('----------------------------------------------------');
  console.log('AI Sugoroku Generation API Test');
  console.log('----------------------------------------------------');
  console.log(`NOTE: BASE_URL is set to ${BASE_URL}`);
  console.log('NOTE: Ensure VALID_FAMILY_ID has 25+ posts for Test 1.');
  console.log('----------------------------------------------------');
  
  // Test 1: 正常系 - 有効なfamily_idで、25マスが生成されるか
  await testGenerateEndpoint(
    { family_id: VALID_FAMILY_ID },
    'Test 1: SUCCESS (Valid family_id with sufficient data)',
    200
  );
  
  // Test 2: 異常系 - family_idが指定されていない (400 Bad Requestを期待)
  await testGenerateEndpoint(
    { /* family_id なし */ },
    'Test 2: FAILURE (Missing family_id)',
    400
  );
  
  // Test 3: 異常系 - データベースに存在しない family_id (400 Insufficient dataを期待)
  await testGenerateEndpoint(
    { family_id: INVALID_FAMILY_ID },
    'Test 3: FAILURE (Non-existent family_id, expecting 400 Insufficient data)',
    400
  );

  // Test 4: 異常系 - 投稿データが25件未満の family_id (400 Insufficient dataを期待)
  await testGenerateEndpoint(
    { family_id: LOW_DATA_FAMILY_ID },
    'Test 4: FAILURE (Insufficient data, expecting 400 Insufficient data)',
    400
  );
  
  console.log('\n--- All Tests Completed ---');
}

// テスト実行
runAllTests();