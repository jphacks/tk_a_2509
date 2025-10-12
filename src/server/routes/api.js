const express = require("express");
const { v4: uuidv4 } = require('uuid');
const fs = require('fs'); // ファイルシステムモジュールを追加
const path = require('path'); // パス操作モジュールを追加
const supabase = require('../supabaseClient');
const router = express.Router();

/* GET users listing. */
router.get("/users", function(req, res, next) {
  console.log('get "users" route hit');
  res.send({ users: ["joe", "bernie", "tulsi", "donald", "bill"] });
});

/* ✅POST /api/auth/register - ユーザー登録とファミリー作成 */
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

/* ✅POST /api/auth/join - 既存ファミリーへの参加 */
router.post("/auth/join", async function(req, res, next) {
  try {
    const { user_name, role, family_id, icon_emoji } = req.body;

    // リクエストボディのバリデーション
    if (!user_name || !role || !family_id || !icon_emoji) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'user_name, role, family_id, and icon_emoji are required'
      });
    }

    // 1. familiesテーブルでfamily_idが存在するかチェック
    console.log('Checking if family exists...');
    const { data: existingFamily, error: familyCheckError } = await supabase
      .from('families')
      .select('family_id')
      .eq('family_id', family_id)
      .maybeSingle();

    if (familyCheckError) {
      console.error('Family check error:', familyCheckError);
      return res.status(500).json({
        error: 'Failed to check family existence',
        message: familyCheckError.message
      });
    }

    // 2. ファミリーが存在しない場合
    if (!existingFamily) {
      return res.status(404).json({
        error: 'Family not found',
        message: `Family with ID '${family_id}' does not exist`
      });
    }

    console.log('Family found:', existingFamily);

    // 3. UUIDでuser_idを生成
    const user_id = uuidv4();

    // 4. usersテーブルにユーザーを作成
    console.log('Creating user for existing family...');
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
      return res.status(500).json({
        error: 'Failed to create user',
        message: userError.message
      });
    }

    console.log('User created:', userData);

    // 成功レスポンス
    res.status(201).json({
      message: 'User successfully joined existing family',
      data: {
        family: existingFamily,
        user: userData[0]
      }
    });

  } catch (error) {
    console.error('Join error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* ✅POST /api/posts - 新規投稿作成 */
router.post("/posts", async function(req, res, next) {
  try {
    const { user_id, text, image_url } = req.body;

    // リクエストボディのバリデーション
    if (!user_id || !text) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'user_id and text are required'
      });
    }

    // 1. usersテーブルからuser_idでfamily_idを取得
    console.log('Looking up user and family_id...');
    const { data: userData, error: userLookupError } = await supabase
      .from('users')
      .select('user_id, family_id, username')
      .eq('user_id', user_id)
      .maybeSingle();

    if (userLookupError) {
      console.error('User lookup error:', userLookupError);
      return res.status(500).json({
        error: 'Failed to lookup user',
        message: userLookupError.message
      });
    }

    // 2. ユーザーが存在しない場合
    if (!userData) {
      return res.status(404).json({
        error: 'User not found',
        message: `User with ID '${user_id}' does not exist`
      });
    }

    console.log('User found:', userData);

    // 3. postsテーブルに投稿を作成
    console.log('Creating new post...');
    const { data: postData, error: postError } = await supabase
      .from('posts')
      .insert([
        {
          family_id: userData.family_id,
          user_id: user_id,
          text: text,
          image_url: image_url || null
        }
      ])
      .select();

    if (postError) {
      console.error('Post creation error:', postError);
      return res.status(500).json({
        error: 'Failed to create post',
        message: postError.message
      });
    }

    console.log('Post created:', postData);

    // 成功レスポンス
    res.status(201).json({
      message: 'Post created successfully',
      data: {
        post: postData[0],
        user: {
          user_id: userData.user_id,
          username: userData.username,
          family_id: userData.family_id
        }
      }
    });

  } catch (error) {
    console.error('Post creation error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* ✅GET /api/families/{family_id} - 家族メンバー一覧取得 */
router.get("/families/:family_id", async function(req, res, next) {
  try {
    const { family_id } = req.params;

    // family_idパラメータのバリデーション
    if (!family_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'family_id parameter is required'
      });
    }

    console.log('Looking up family members for family_id:', family_id);

    // 1. familiesテーブルでfamily_idが存在するかチェック
    const { data: familyData, error: familyCheckError } = await supabase
      .from('families')
      .select('family_id, name')
      .eq('family_id', family_id)
      .maybeSingle();

    if (familyCheckError) {
      console.error('Family check error:', familyCheckError);
      return res.status(500).json({
        error: 'Failed to check family existence',
        message: familyCheckError.message
      });
    }

    // 2. ファミリーが存在しない場合
    if (!familyData) {
      return res.status(404).json({
        error: 'Family not found',
        message: `Family with ID '${family_id}' does not exist`
      });
    }

    console.log('Family found:', familyData);

    // 3. usersテーブルからfamily_idに一致するメンバーを取得
    const { data: membersData, error: membersError } = await supabase
      .from('users')
      .select('user_id, username, role, icon_emoji')
      .eq('family_id', family_id);

    if (membersError) {
      console.error('Members lookup error:', membersError);
      return res.status(500).json({
        error: 'Failed to fetch family members',
        message: membersError.message
      });
    }

    console.log('Family members found:', membersData);

    // 成功レスポンス
    res.status(200).json({
      message: 'Family members retrieved successfully',
      data: {
        family: familyData,
        members: membersData || []
      }
    });

  } catch (error) {
    console.error('Family members lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* ✅GET /api/users/{user_id}/feed - 特定ユーザーの投稿一覧取得 */
router.get("/users/:user_id/feed", async function(req, res, next) {
  try {
    const { user_id } = req.params;

    // user_idパラメータのバリデーション
    if (!user_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'user_id parameter is required'
      });
    }

    console.log('Looking up user feed for user_id:', user_id);

    // 1. usersテーブルでuser_idが存在するかチェック
    const { data: userData, error: userCheckError } = await supabase
      .from('users')
      .select('user_id, username, family_id, role, icon_emoji') 
      .eq('user_id', user_id)
      .maybeSingle();

    if (userCheckError) {
      console.error('User check error:', userCheckError);
      return res.status(500).json({
        error: 'Failed to check user existence',
        message: userCheckError.message
      });
    }

    // 2. ユーザーが存在しない場合
    if (!userData) {
      return res.status(404).json({
        error: 'User not found',
        message: `User with ID '${user_id}' does not exist`
      });
    }

    console.log('User found:', userData);

    // 3. postsテーブルからuser_idに一致する投稿を取得
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select('post_id, text, image_url, created_at')
      .eq('user_id', user_id)
      .order('created_at', { ascending: false });

    if (postsError) {
      console.error('Posts lookup error:', postsError);
      return res.status(500).json({
        error: 'Failed to fetch user posts',
        message: postsError.message
      });
    }

    console.log('User posts found:', postsData);

    // 成功レスポンス
    res.status(200).json({
      message: 'User feed retrieved successfully',
      data: {
        user: userData,
        posts: postsData || []
      }
    });

  } catch (error) {
    console.error('User feed lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* ✅GET /api/posts - 全家族の投稿一覧取得（ページネーション対応） */
router.get("/posts", async function(req, res, next) {
  try {
    const { limit = 10, offset = 0 } = req.query;

    // パラメータのバリデーション
    const limitNum = parseInt(limit);
    const offsetNum = parseInt(offset);

    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({
        error: 'Invalid limit parameter',
        message: 'limit must be a number between 1 and 100'
      });
    }

    if (isNaN(offsetNum) || offsetNum < 0) {
      return res.status(400).json({
        error: 'Invalid offset parameter',
        message: 'offset must be a number greater than or equal to 0'
      });
    }

    console.log('Fetching posts with limit:', limitNum, 'offset:', offsetNum);

    // postsテーブルから投稿を取得（新しい順、ページネーション対応）
    const { data: postsData, error: postsError } = await supabase
      .from('posts')
      .select(`
        post_id,
        text,
        image_url,
        created_at,
        user_id,
        users!inner(
          username,
          role,
          icon_emoji
        )
      `)
      .order('created_at', { ascending: false })
      .range(offsetNum, offsetNum + limitNum - 1);

    if (postsError) {
      console.error('Posts lookup error:', postsError);
      return res.status(500).json({
        error: 'Failed to fetch posts',
        message: postsError.message
      });
    }

    // レスポンス用のデータを整形
    const formattedPosts = postsData.map(post => ({
      post_id: post.post_id,
      text: post.text,
      image_url: post.image_url,
      created_at: post.created_at,
      user: {
        user_id: post.user_id,
        username: post.users.username,
        role: post.users.role,
        icon_emoji: post.users.icon_emoji
      }
    }));

    console.log('Posts found:', formattedPosts.length);

    // 成功レスポンス
    res.status(200).json({
      message: 'Posts retrieved successfully',
      data: {
        posts: formattedPosts,
        pagination: {
          limit: limitNum,
          offset: offsetNum,
          count: formattedPosts.length
        }
      }
    });

  } catch (error) {
    console.error('Posts feed lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* POST /api/posts/{post_id}/comments - 投稿へのコメント作成 */
router.post("/posts/:post_id/comments", async function(req, res, next) {
  try {
    const { post_id } = req.params;
    const { user_id, text } = req.body;

    // パラメータのバリデーション
    if (!post_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'post_id parameter is required'
      });
    }

    if (!user_id || !text) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'user_id and text are required'
      });
    }

    console.log('Creating comment for post_id:', post_id, 'by user_id:', user_id);

    // 1. postsテーブルでpost_idが存在するかチェック
    const { data: postData, error: postCheckError } = await supabase
      .from('posts')
      .select('post_id')
      .eq('post_id', post_id)
      .maybeSingle();

    if (postCheckError) {
      console.error('Post check error:', postCheckError);
      return res.status(500).json({
        error: 'Failed to check post existence',
        message: postCheckError.message
      });
    }

    // 2. 投稿が存在しない場合
    if (!postData) {
      return res.status(404).json({
        error: 'Post not found',
        message: `Post with ID '${post_id}' does not exist`
      });
    }

    console.log('Post found:', postData);

    // 3. usersテーブルでuser_idが存在するかチェック
    const { data: userData, error: userCheckError } = await supabase
      .from('users')
      .select('user_id, username')
      .eq('user_id', user_id)
      .maybeSingle();

    if (userCheckError) {
      console.error('User check error:', userCheckError);
      return res.status(500).json({
        error: 'Failed to check user existence',
        message: userCheckError.message
      });
    }

    // 4. ユーザーが存在しない場合
    if (!userData) {
      return res.status(404).json({
        error: 'User not found',
        message: `User with ID '${user_id}' does not exist`
      });
    }

    console.log('User found:', userData);

    // 5. post_commentsテーブルにコメントを作成
    console.log('Creating comment...');
    const { data: commentData, error: commentError } = await supabase
      .from('post_comments')
      .insert([
        {
          post_id: post_id,
          user_id: user_id,
          text: text
        }
      ])
      .select();

    if (commentError) {
      console.error('Comment creation error:', commentError);
      return res.status(500).json({
        error: 'Failed to create comment',
        message: commentError.message
      });
    }

    console.log('Comment created:', commentData);

    // 成功レスポンス
    res.status(201).json({
      message: 'Comment created successfully',
      data: {
        comment: commentData[0],
        post: {
          post_id: postData.post_id
        },
        user: {
          user_id: userData.user_id,
          username: userData.username
        }
      }
    });

  } catch (error) {
    console.error('Comment creation error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* GET /api/posts/{post_id}/comments - 投稿のコメント一覧取得 */
router.get("/posts/:post_id/comments", async function(req, res, next) {
  try {
    const { post_id } = req.params;

    // post_idパラメータのバリデーション
    if (!post_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'post_id parameter is required'
      });
    }

    console.log('Looking up comments for post_id:', post_id);

    // 1. postsテーブルでpost_idが存在するかチェック
    const { data: postData, error: postCheckError } = await supabase
      .from('posts')
      .select('post_id')
      .eq('post_id', post_id)
      .maybeSingle();

    if (postCheckError) {
      console.error('Post check error:', postCheckError);
      return res.status(500).json({
        error: 'Failed to check post existence',
        message: postCheckError.message
      });
    }

    // 2. 投稿が存在しない場合
    if (!postData) {
      return res.status(404).json({
        error: 'Post not found',
        message: `Post with ID '${post_id}' does not exist`
      });
    }

    console.log('Post found:', postData);

    // 3. post_commentsテーブルからコメントを取得（ユーザー情報も含む）
    const { data: commentsData, error: commentsError } = await supabase
      .from('post_comments')
      .select(`
        comment_id,
        text,
        created_at,
        user_id,
        users!inner(
          username,
          role,
          icon_emoji
        )
      `)
      .eq('post_id', post_id)
      .order('created_at', { ascending: true });

    if (commentsError) {
      console.error('Comments lookup error:', commentsError);
      return res.status(500).json({
        error: 'Failed to fetch comments',
        message: commentsError.message
      });
    }

    console.log('Comments found:', commentsData);

    // レスポンス用のデータを整形
    const formattedComments = commentsData.map(comment => ({
      comment_id: comment.comment_id,
      text: comment.text,
      created_at: comment.created_at,
      user: {
        user_id: comment.user_id,
        username: comment.users.username,
        role: comment.users.role,
        icon_emoji: comment.users.icon_emoji
      }
    }));

    // 成功レスポンス
    res.status(200).json({
      message: 'Comments retrieved successfully',
      data: {
        post: {
          post_id: postData.post_id
        },
        comments: formattedComments
      }
    });

  } catch (error) {
    console.error('Comments lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

/* POST /api/posts/{post_id}/likes - 投稿へのいいね作成 */
router.post("/posts/:post_id/likes", async function(req, res, next) {
  try {
    const { post_id } = req.params;
    const { user_id } = req.body;

    // パラメータのバリデーション
    if (!post_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'post_id parameter is required'
      });
    }

    if (!user_id) {
      return res.status(400).json({
        error: 'Missing required field',
        message: 'user_id is required'
      });
    }

    console.log('Creating like for post_id:', post_id, 'by user_id:', user_id);

    // 1. postsテーブルでpost_idが存在するかチェック
    const { data: postData, error: postCheckError } = await supabase
      .from('posts')
      .select('post_id')
      .eq('post_id', post_id)
      .maybeSingle();

    if (postCheckError) {
      console.error('Post check error:', postCheckError);
      return res.status(500).json({
        error: 'Failed to check post existence',
        message: postCheckError.message
      });
    }

    // 2. 投稿が存在しない場合
    if (!postData) {
      return res.status(404).json({
        error: 'Post not found',
        message: `Post with ID '${post_id}' does not exist`
      });
    }

    console.log('Post found:', postData);

    // 3. usersテーブルでuser_idが存在するかチェック
    const { data: userData, error: userCheckError } = await supabase
      .from('users')
      .select('user_id, username')
      .eq('user_id', user_id)
      .maybeSingle();

    if (userCheckError) {
      console.error('User check error:', userCheckError);
      return res.status(500).json({
        error: 'Failed to check user existence',
        message: userCheckError.message
      });
    }

    // 4. ユーザーが存在しない場合
    if (!userData) {
      return res.status(404).json({
        error: 'User not found',
        message: `User with ID '${user_id}' does not exist`
      });
    }

    console.log('User found:', userData);

    // 5. 既にいいねが存在するかチェック
    const { data: existingLike, error: likeCheckError } = await supabase
      .from('post_likes')
      .select('id')
      .eq('post_id', post_id)
      .eq('user_id', user_id)
      .maybeSingle();

    if (likeCheckError) {
      console.error('Like check error:', likeCheckError);
      return res.status(500).json({
        error: 'Failed to check existing like',
        message: likeCheckError.message
      });
    }

    // 6. 既にいいねが存在する場合
    if (existingLike) {
      return res.status(409).json({
        error: 'Like already exists',
        message: 'User has already liked this post'
      });
    }

    // 7. post_likesテーブルにいいねを作成
    console.log('Creating like...');
    const { data: likeData, error: likeError } = await supabase
      .from('post_likes')
      .insert([
        {
          post_id: post_id,
          user_id: user_id
        }
      ])
      .select();

    if (likeError) {
      console.error('Like creation error:', likeError);
      return res.status(500).json({
        error: 'Failed to create like',
        message: likeError.message
      });
    }

    console.log('Like created:', likeData);

    // 成功レスポンス
    res.status(201).json({
      message: 'Like created successfully',
      data: {
        like: likeData[0],
        post: {
          post_id: postData.post_id
        },
        user: {
          user_id: userData.user_id,
          username: userData.username
        }
      }
    });

  } catch (error) {
    console.error('Like creation error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

module.exports = router;

/* GET /api/posts/{post_id}/likes - 投稿のいいね情報とユーザー一覧取得 */
router.get("/posts/:post_id/likes", async function(req, res, next) {
  try {
    const { post_id } = req.params;

    // post_idパラメータのバリデーション
    if (!post_id) {
      return res.status(400).json({
        error: 'Missing required parameter',
        message: 'post_id parameter is required'
      });
    }

    console.log('Fetching likes and users for post_id:', post_id);

    // 1. postsテーブルでpost_idが存在するかチェック（投稿が存在しないといいねも存在しない）
    const { data: postData, error: postCheckError } = await supabase
      .from('posts')
      .select('post_id')
      .eq('post_id', post_id)
      .maybeSingle();

    if (postCheckError) {
      console.error('Post check error:', postCheckError);
      return res.status(500).json({
        error: 'Failed to check post existence',
        message: postCheckError.message
      });
    }

    if (!postData) {
      return res.status(404).json({
        error: 'Post not found',
        message: `Post with ID '${post_id}' does not exist`
      });
    }

    // 2. post_likesテーブルをクエリし、いいね！したユーザー情報を取得
    const { data: likesData, error: likesError } = await supabase
      .from('post_likes')
      .select(`
        id,
        created_at,
        user:user_id (
          user_id,
          username,
          role,
          icon_emoji
        )
      `)
      .eq('post_id', post_id); // 指定された投稿IDに一致するいいね！のみを取得

    if (likesError) {
      console.error('Likes lookup error:', likesError);
      return res.status(500).json({
        error: 'Failed to fetch likes',
        message: likesError.message
      });
    }

    console.log('Total likes found:', likesData.length);

    // 3. レスポンス用にデータを整形
    const formattedUsers = likesData.map(like => ({
      user_id: like.user.user_id,
      username: like.user.username,
      role: like.user.role,
      icon_emoji: like.user.icon_emoji,
      liked_at: like.created_at
    }));

    // 成功レスポンス
    res.status(200).json({
      message: 'Likes retrieved successfully',
      data: {
        post_id: post_id,
        like_count: likesData.length, // 💡 いいね！の合計数
        users: formattedUsers         // 💡 いいね！したユーザーのリスト
      }
    });

  } catch (error) {
    console.error('Likes lookup error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
});

// Node.jsのバックエンドコード
const { GoogleGenAI } = require("@google/genai");

// Node.jsの環境変数からAPIキーを読み込む
const geminiKey = process.env.GEMINI_API_KEY; 

if (!geminiKey) {
  console.error("GEMINI_API_KEY is missing. AI routes will not function.");
}

const ai = new GoogleGenAI({ apiKey: geminiKey });

// --- プロンプトファイルの読み込み処理 ---
let sugorokuPrompt;
try {
    // __dirname は現在のファイルが配置されているディレクトリのパス
    const promptPath = path.join(__dirname, 'prompt.md'); 
    // 同期的にファイルを読み込み、UTF-8文字列として格納
    sugorokuPrompt = fs.readFileSync(promptPath, 'utf8'); 
    console.log("Successfully loaded sugoroku prompt from prompt.md.");
} catch (e) {
    // ファイル読み込みに失敗した場合
    console.error("Failed to load prompt.md:", e);
    sugorokuPrompt = ""; // プロンプトを空にしておき、後のエラーハンドリングに任せる
}


/* POST /api/game/generate - 投稿データに基づいたAI文章生成 */
router.post("/game/generate", async function(req, res, next) {
  try {
    // 💡 修正点 1: リクエストボディから family_id のみを取得
    const { family_id } = req.body; 

    // 💡 修正点 2: family_id のバリデーション
    if (!family_id) {
        return res.status(400).json({
            error: 'Missing required field',
            message: 'family_id is required in the request body.'
        });
    }

    // プロンプトファイルがロードされているかチェック
    if (!sugorokuPrompt) {
         return res.status(500).json({
            error: 'AI prompt is missing',
            message: 'The prompt.md file could not be loaded on the server.'
        });
    }

    // 1. Supabaseから family_id に一致する投稿データを取得
    console.log(`Fetching all posts for family_id: ${family_id} for AI context...`);
    
    const { data: postsData, error: postsError } = await supabase
        .from('posts')
        .select(`
            post_id,
            text,
            image_url,
            created_at,
            users!inner(
                username,
                role,
                icon_emoji
            )
        `)
        // 💡 修正点 3: family_id でフィルタリング
        .eq('family_id', family_id)
        .order('created_at', { ascending: false }); 

    if (postsError) {
        console.error('Posts lookup error:', postsError);
        return res.status(500).json({
            error: 'Failed to fetch posts from DB for AI generation',
            message: postsError.message
        });
    }

    // 投稿が25件未満の場合はエラー
    if (postsData.length < 25) {
        return res.status(400).json({
            error: 'Insufficient data',
            message: `At least 25 posts are required to create the board for family ${family_id}, but only ${postsData.length} found.`
        });
    }

    // 2. 取得したデータをAIに渡すためのJSON文字列に整形
    const aiData = postsData.map(post => ({
        post_id: post.post_id,
        text: post.text,
        image_url: post.image_url,
        created_at: post.created_at,
        user_role: post.users.role, 
        username: post.users.username 
    }));
    
    const postsDataString = JSON.stringify(aiData, null, 2);

    // 3. プロンプトの構築
    const fullPrompt = `${sugorokuPrompt}\n\n[POSTS_DATA]\n${postsDataString}`;

  // 4. 開発環境またはAPIキーが未設定の場合はモック応答を返す
  if (!geminiKey || process.env.NODE_ENV === 'development') {
    console.log('GEMINI_API_KEY missing or development mode - returning mock AI response for /api/game/generate');
    // 簡易のモックJSONを作成（実際はAIが返す形式に合わせる）
    const mock = {
      title: 'モック：家族すごろく',
      cells: Array.from({ length: 12 }).map((_, i) => ({
        id: i + 1,
        title: `マス ${i + 1}`,
        text: i % 3 === 0 ? 'チャレンジ (モック)' : (i % 3 === 1 ? 'ヒント (モック)' : 'ボーナス (モック)'),
        color: i % 2 === 0 ? '#fff' : '#f8fafc'
      }))
    };

    return res.status(200).json({ message: 'Mock generation (development)', data: mock });
  }

  // 4. Gemini APIの呼び出し
  console.log('Sending complex RAG-like request to Gemini API...');
  let response;
  try {
    response = await ai.models.generateContent({
      model: "gemini-2.5-pro", 
      contents: [
        { role: "user", parts: [{ text: fullPrompt }] }
      ]
    });
  } catch (err) {
    console.error('Initial call to Gemini failed:', err.message || err);
    // 特定の ByteString エラーが発生したら、Unicode を \uXXXX 形式に変換してリトライ
    const msg = (err && err.message) ? err.message : '';
    if (msg.includes('ByteString') || msg.includes('Cannot convert argument to a ByteString')) {
      console.log('Detected ByteString conversion error. Retrying with escaped Unicode prompt...');
      const escaped = fullPrompt.replace(/[^\x00-\xFF]/g, (ch) => {
        return `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`;
      });
      try {
        response = await ai.models.generateContent({
          model: "gemini-2.5-pro",
          contents: [ { role: "user", parts: [{ text: escaped }] } ]
        });
      } catch (err2) {
        console.error('Retry with escaped prompt also failed:', err2.message || err2);
        throw err2; // outer catch will handle
      }
    } else {
      throw err; // rethrow original
    }
  }

  const generatedText = response.text.trim();

    // 5. JSONのパースとエラー処理
    let generatedJson;
    try {
        // AIが返したテキストから、Markdownのコードブロック記号（```json や ```）を削除
        const cleanedText = generatedText
            .replace(/^```json\s*/, '') // 行頭の ```json を削除
            .replace(/\s*```$/, '')      // 行末の ``` を削除
            .trim();

        generatedJson = JSON.parse(cleanedText);
    } catch (e) {
        console.error('Failed to parse AI response JSON:', e);
        // パース失敗時も、元のAI出力を返すことでデバッグに役立てる
        return res.status(500).json({
            error: 'AI did not return valid JSON.',
            raw_ai_output: generatedText
        });
    }

    // 6. 成功レスポンスの返却
    res.status(200).json({
        message: 'Sugoroku board generated successfully by AI',
        data: generatedJson
    });

  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({
      error: 'Internal server error during AI generation',
      message: error.message
    });
  }
});

router.post("/game/board/generate", async function boardGenerateHandler(req, res) {
  try {
    // 1. リクエストボディからマス目データ（board）を取得
    const { board } = req.body; 

    // 2. データのバリデーション
    if (!board || !Array.isArray(board) || board.length === 0) {
        // return res.status(400).json({
        //     error: 'Invalid board data',
        //     message: 'Request body must contain a non-empty "board" array.'
        // });
        console.error('Validation Error: board array is missing or empty.');
        // デモのため早期リターンをコメントアウト
        // return; 
    }
    
    // データの構造をさらにチェック（例: 最初の要素に id, text, image があるか）
    if (!board[0].id || !board[0].text || typeof board[0].image === 'undefined') {
        // return res.status(400).json({
        //     error: 'Invalid board item structure',
        //     message: 'Each item in the board array must contain "id", "text", and "image".'
        // });
        console.error('Validation Error: board item structure is incorrect.');
        // デモのため早期リターンをコメントアウト
        // return; 
    }
    
    console.log(`PDF変換リクエストを受信しました。マス数: ${board.length}`);

    // 3. コア処理の呼び出し: PDF生成サービスにマス目データを渡し、バイナリデータを受け取る
    // 💡 実際の環境では generateBoardPdf(board) を使用
    // const pdfBytes = await generateBoardPdf(board); 
    
    // デモとしてPDFバイナリの生成をシミュレーション
    const pdfBytes = await new Promise(resolve => {
        setTimeout(() => {
            console.log('PDF生成処理をシミュレーション完了...');
            // ダミーのPDFバイナリデータ (実際は pdfDoc.save() の結果)
            resolve(new Uint8Array([37, 80, 68, 70, 45, 49, 46, 52, 10])); 
        }, 1500); // 処理時間シミュレーション
    });
    
    // 4. 成功レスポンスの返却
    // クライアントにPDFファイルとして認識させるためのヘッダーを設定
    // res.setHeader('Content-Type', 'application/pdf');
    // res.setHeader('Content-Disposition', 'attachment; filename="sugoroku_board.pdf"');
    
    // res.status(200).send(Buffer.from(pdfBytes));

    console.log('PDFバイナリデータをクライアントに送信 (シミュレーション成功)');
    
    // 実際のExpress環境ではないため、結果オブジェクトを返却
    return {
        status: 200,
        headers: { 'Content-Type': 'application/pdf' },
        data: 'PDFバイナリデータ (シミュレーション)',
        message: `PDF生成に成功しました。マス数: ${board.length}`
    };

  } catch (error) {
    console.error('PDF生成中にサーバーエラーが発生しました:', error);
    // res.status(500).json({
    //   error: 'Internal server error during PDF generation',
    //   message: error.message
    // });
    return {
        status: 500,
        error: 'Internal server error during PDF generation',
        message: error.message
    };
  }
});


module.exports = router;