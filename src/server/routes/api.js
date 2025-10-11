const express = require("express");
const { v4: uuidv4 } = require('uuid');
const supabase = require('../supabaseClient');
const router = express.Router();

/* GET users listing. */
router.get("/users", function(req, res, next) {
  console.log('get "users" route hit');
  res.send({ users: ["joe", "bernie", "tulsi", "donald", "bill"] });
});

/* POST /api/auth/register - ユーザー登録とファミリー作成 */
router.post("/auth/register", async function(req, res, next) {
  try {
    const { name, user_name, role, family_id, icon_emoji } = req.body;

    // リクエストボディのバリデーション
    if (!name || !user_name || !role || !family_id || !icon_emoji) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'name, user_name, role, family_id, and icon_emoji are required'
      });
    }

    // UUIDでuser_idを生成
    const user_id = uuidv4();

    // トランザクション開始（Supabaseでは複数の操作を順次実行）
    console.log('Creating family and user...');

    // 1. familiesテーブルにファミリーを作成
    const { data: familyData, error: familyError } = await supabase
      .from('families')
      .insert([
        {
          name: name,
          family_id: family_id
        }
      ])
      .select();

    if (familyError) {
      console.error('Family creation error:', familyError);
      return res.status(500).json({
        error: 'Failed to create family',
        message: familyError.message
      });
    }

    console.log('Family created:', familyData);

    // 2. usersテーブルにユーザーを作成
    const { data: userData, error: userError } = await supabase
      .from('users')
      .insert([
        {
          user_id: user_id,
          family_id: family_id,
          username: user_name,
          role: role,
          icon_emoji: icon_emoji
        }
      ])
      .select();

    if (userError) {
      console.error('User creation error:', userError);
      // ファミリーが作成されているので、ロールバックは手動で行う必要がある
      // ここでは簡略化のため、エラーメッセージのみ返す
      return res.status(500).json({
        error: 'Failed to create user',
        message: userError.message
      });
    }

    console.log('User created:', userData);

    // 成功レスポンス
    res.status(201).json({
      message: 'User and family created successfully',
      data: {
        family: familyData[0],
        user: userData[0]
      }
    });

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;
