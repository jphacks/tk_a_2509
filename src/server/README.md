# Server Setup

## 環境変数の設定

サーバーを起動する前に、`.env`ファイルを作成してSupabaseの設定を行ってください。

```bash
# .envファイルを作成
touch .env
```

`.env`ファイルに以下の内容を追加してください：

```env
# Supabase Configuration
SUPABASE_URL=your_supabase_url_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Server Configuration
PORT=8080
```

## 依存関係のインストール

```bash
npm install
```

## サーバーの起動

```bash
npm start
```

## API エンドポイント

### POST /api/auth/register

ユーザー登録とファミリー作成を行うエンドポイントです。

#### リクエストボディ

```json
{
  "name": "田中家",
  "user_name": "太郎", 
  "role": "お父さん",
  "family_id": "family_12345",
  "icon_emoji": "👨"
}

```

#### レスポンス

成功時（201）:
```json
{
  "message": "User and family created successfully",
  "data": {
    "family": {
      "name": "田中家",
      "family_id": "family_12345"
    },
    "user": {
      "user_id": "generated-uuid",
      "family_id": "family_12345", 
      "username": "tanaka_taro",
      "role": "お父さん",
      "icon_emoji": "👨"
    }
  }
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### POST /api/auth/join

既存のファミリーに参加するエンドポイントです。

#### リクエストボディ

```json
{
  "user_name": "花子", 
  "role": "子供",
  "family_id": "PJGN9T",
  "icon_emoji": "👧"
}
```

#### レスポンス

成功時（201）:
```json
{
  "message": "User successfully joined existing family",
  "data": {
    "family": {
      "name": "佐藤家",
      "family_id": "PJGN9T"
    },
    "user": {
      "user_id": "generated-uuid",
      "family_id": "PJGN9T", 
      "username": "花子",
      "role": "子供",
      "icon_emoji": "👧"
    }
  }
}
```

ファミリーが存在しない場合（404）:
```json
{
  "error": "Family not found",
  "message": "Family with ID 'PJGN9T' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### POST /api/posts

新規投稿を作成するエンドポイントです。

#### リクエストボディ

```json
{
  "user_id": "550e8400-e29b-41d4-a716-446655440000",
  "text": "今日は家族でピクニックに行きました！",
  "image_url": "https://example.com/picnic.jpg"
}
```

#### レスポンス

成功時（201）:
```json
{
  "message": "Post created successfully",
  "data": {
    "post": {
      "family_id": "PJGN9T",
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "text": "今日は家族でピクニックに行きました！",
      "image_url": "https://example.com/picnic.jpg"
    },
    "user": {
      "user_id": "550e8400-e29b-41d4-a716-446655440000",
      "username": "sato_hanako",
      "family_id": "PJGN9T"
    }
  }
}
```

ユーザーが存在しない場合（404）:
```json
{
  "error": "User not found",
  "message": "User with ID '550e8400-e29b-41d4-a716-446655440000' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### GET /api/families/{family_id}

家族メンバー一覧を取得するエンドポイントです。

#### URL パラメータ

- `family_id`: ファミリーID

#### レスポンス

成功時（200）:
```json
{
  "message": "Family members retrieved successfully",
  "data": {
    "family": {
      "family_id": "PJGN9T",
      "name": "佐藤家"
    },
    "members": [
      {
        "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
        "username": "花子",
        "role": "子供",
        "icon_emoji": "👧"
      },
      {
        "user_id": "970d3e66-7927-44ec-aae3-4cd18b2e2c2f",
        "username": "太郎",
        "role": "お父さん",
        "icon_emoji": "👨"
      }
    ]
  }
}
```

ファミリーが存在しない場合（404）:
```json
{
  "error": "Family not found",
  "message": "Family with ID 'PJGN9T' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### GET /api/users/{user_id}/feed

特定ユーザーの投稿一覧を取得するエンドポイントです。

#### URL パラメータ

- `user_id`: ユーザーID

#### レスポンス

成功時（200）:
```json
{
  "message": "User feed retrieved successfully",
  "data": {
    "user": {
      "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
      "username": "花子",
      "family_id": "PJGN9T",
      "role": "母",
      "icon_emoji": "👩" 
    },
    "posts": [
      {
        "post_id": "post-uuid-1",
        "text": "今日は家族でピクニックに行きました！",
        "image_url": "https://example.com/picnic.jpg",
        "created_at": "2024-01-15T10:30:00Z"
      },
      {
        "post_id": "post-uuid-2",
        "text": "美味しいケーキを食べました",
        "image_url": null,
        "created_at": "2024-01-14T15:20:00Z"
      }
    ]
  }
}
```

ユーザーが存在しない場合（404）:
```json
{
  "error": "User not found",
  "message": "User with ID '01f4a618-da15-4e7e-a8e4-08ff09c40456' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### GET /api/posts

全家族の投稿一覧を取得するエンドポイントです（ページネーション対応）。

#### クエリパラメータ

- `limit` (optional): 取得件数（デフォルト: 10, 最大: 100）
- `offset` (optional): オフセット（デフォルト: 0）

#### レスポンス

成功時（200）:
```json
{
  "message": "Posts retrieved successfully",
  "data": {
    "posts": [
      {
        "post_id": "post-uuid-1",
        "text": "今日は家族でピクニックに行きました！",
        "image_url": "https://example.com/picnic.jpg",
        "created_at": "2024-01-15T10:30:00Z",
        "user": {
          "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
          "username": "花子",
          "role": "子供",
          "icon_emoji": "👧"
        }
      },
      {
        "post_id": "post-uuid-2",
        "text": "美味しいケーキを食べました",
        "image_url": null,
        "created_at": "2024-01-14T15:20:00Z",
        "user": {
          "user_id": "970d3e66-7927-44ec-aae3-4cd18b2e2c2f",
          "username": "太郎",
          "role": "お父さん",
          "icon_emoji": "👨"
        }
      }
    ],
    "pagination": {
      "limit": 10,
      "offset": 0,
      "count": 2
    }
  }
}
```

パラメータエラー時（400）:
```json
{
  "error": "Invalid limit parameter",
  "message": "limit must be a number between 1 and 100"
}
```

エラー時（500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### POST /api/posts/{post_id}/comments

投稿へのコメントを作成するエンドポイントです。

#### URL パラメータ

- `post_id`: 投稿ID

#### リクエストボディ

```json
{
  "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
  "text": "素晴らしい投稿ですね！とても楽しく読ませていただきました。"
}
```

#### レスポンス

成功時（201）:
```json
{
  "message": "Comment created successfully",
  "data": {
    "comment": {
      "post_id": "post-uuid-1",
      "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
      "text": "素晴らしい投稿ですね！とても楽しく読ませていただきました。"
    },
    "post": {
      "post_id": "post-uuid-1"
    },
    "user": {
      "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
      "username": "花子"
    }
  }
}
```

投稿が存在しない場合（404）:
```json
{
  "error": "Post not found",
  "message": "Post with ID 'post-uuid-1' does not exist"
}
```

ユーザーが存在しない場合（404）:
```json
{
  "error": "User not found",
  "message": "User with ID '01f4a618-da15-4e7e-a8e4-08ff09c40456' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### GET /api/posts/{post_id}/comments

投稿のコメント一覧を取得するエンドポイントです。

#### URL パラメータ

- `post_id`: 投稿ID

#### レスポンス

成功時（200）:
```json
{
  "message": "Comments retrieved successfully",
  "data": {
    "post": {
      "post_id": "674dffff-13ac-4cb9-bd54-e855ea563030"
    },
    "comments": [
      {
        "comment_id": "comment-uuid-1",
        "text": "素晴らしい投稿ですね！とても楽しく読ませていただきました。",
        "created_at": "2024-01-15T10:30:00Z",
        "user": {
          "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
          "username": "花子",
          "role": "子供",
          "icon_emoji": "👧"
        }
      },
      {
        "comment_id": "comment-uuid-2",
        "text": "私も同じ気持ちです！",
        "created_at": "2024-01-15T11:00:00Z",
        "user": {
          "user_id": "970d3e66-7927-44ec-aae3-4cd18b2e2c2f",
          "username": "太郎",
          "role": "お父さん",
          "icon_emoji": "👨"
        }
      }
    ]
  }
}
```

投稿が存在しない場合（404）:
```json
{
  "error": "Post not found",
  "message": "Post with ID '674dffff-13ac-4cb9-bd54-e855ea563030' does not exist"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### POST /api/posts/{post_id}/likes

投稿へのいいねを作成するエンドポイントです。

#### URL パラメータ

- `post_id`: 投稿ID

#### リクエストボディ

```json
{
  "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456"
}
```

#### レスポンス

成功時（201）:
```json
{
  "message": "Like created successfully",
  "data": {
    "like": {
      "id": "like-uuid-1",
      "post_id": "e44a6b5b-ebdb-4b84-90ab-d2d52486d691",
      "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
      "created_at": "2024-01-15T10:30:00Z"
    },
    "post": {
      "post_id": "e44a6b5b-ebdb-4b84-90ab-d2d52486d691"
    },
    "user": {
      "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
      "username": "花子"
    }
  }
}
```

投稿が存在しない場合（404）:
```json
{
  "error": "Post not found",
  "message": "Post with ID 'e44a6b5b-ebdb-4b84-90ab-d2d52486d691' does not exist"
}
```

ユーザーが存在しない場合（404）:
```json
{
  "error": "User not found",
  "message": "User with ID '01f4a618-da15-4e7e-a8e4-08ff09c40456' does not exist"
}
```

既にいいねが存在する場合（409）:
```json
{
  "error": "Like already exists",
  "message": "User has already liked this post"
}
```

エラー時（400/500）:
```json
{
  "error": "Error type",
  "message": "Error description"
}
```

### GET /api/posts/{post\_id}/likes

特定の投稿に対する「いいね！」の合計数と、リアクションしたユーザーの情報を取得するエンドポイントです。

#### URL パラメータ

  - `post_id`: 投稿ID

#### レスポンス

成功時（200）:

```json
{
  "message": "Likes retrieved successfully",
  "data": {
    "post_id": "e44a6b5b-ebdb-4b84-90ab-d2d52486d691",
    "like_count": 2,
    "users": [
      {
        "user_id": "01f4a618-da15-4e7e-a8e4-08ff09c40456",
        "username": "花子",
        "role": "子供",
        "icon_emoji": "👧",
        "liked_at": "2024-01-15T10:30:00Z"
      },
      {
        "user_id": "970d3e66-7927-44ec-aae3-4cd18b2e2c2f",
        "username": "太郎",
        "role": "お父さん",
        "icon_emoji": "👨",
        "liked_at": "2024-01-15T11:00:00Z"
      }
    ]
  }
}
```

投稿が存在しない場合（404）:

```json
{
  "error": "Post not found",
  "message": "Post with ID 'e44a6b5b-ebdb-4b84-90ab-d2d52486d691' does not exist"
}
```

エラー時（400/500）:

```json
{
  "error": "Error type",
  "message": "Error description"
}
```


### POST /api/game/generate 🚀

家族の投稿データに基づき、すごろくボード（25マス）を AI が自動生成するエンドポイントです。

#### ⚠️ 必須事項

  * サーバーの同じディレクトリに **`prompt.md`** ファイルが配置され、AIへの指示が記述されている必要があります。
  * `.env`ファイルに **`GEMINI_API_KEY`** が設定されている必要があります。
  * リクエストで指定された `family_id` に、データベース上で**最低 25 件**の投稿が紐づいている必要があります。

<br>

#### リクエストボディ

ボードを生成する対象の `family_id` のみを送信します。

```json
{
  "family_id": "PJGN9T" 
}
```

#### レスポンス

##### 成功時（200 OK）

AIがプロンプトの制約に従って生成した**25マス**のすごろくボードがJSON形式で返されます。

```json
{
  "message": "Sugoroku board generated successfully by AI",
  "data": {
    "board": [
      {
        "id": 1,
        "text": "「レポートが終わらないよぅ！」家族全員から天才的なひらめきをもらえたら、3マス進む！",
        "image": ""
      },
      {
        "id": 4,
        "text": "楽しかったピクニックの写真を公開！この日の思い出を誰よりも早くジェスチャーで当てたら、もう一度サイコロを振る。",
        "image": "https://example.com/picnic.jpg"
      },
      // ... (ID 1から25までの全25マスが続く) ...
    ]
  }
}
```

#### エラー時（400/500）

| Status | エラーケース | レスポンスメッセージ例 |
| :--- | :--- | :--- |
| **400** | `family_id`が未指定。 | `"family_id is required in the request body."` |
| **400** | 投稿データが25件未満。 | `"At least 25 posts are required to create the board for family PJGN9T, but only 15 found."` |
| **500** | AIが厳密なJSONを返せなかった。 | `"AI did not return valid JSON."` (デバッグ用に `raw_ai_output` が含まれます) |
| **500** | `prompt.md`ファイルの読み込み失敗。 | `"The prompt.md file could not be loaded on the server."` |

## テスト

エンドポイントのテストを行うには：

### 登録エンドポイントのテスト
```bash
node test-register.js
```

### 参加エンドポイントのテスト
```bash
node test-join.js
```

### 投稿エンドポイントのテスト
```bash
node test-posts.js
```

### 家族メンバー一覧取得エンドポイントのテスト
```bash
node test-families.js
```

### ユーザーフィード取得エンドポイントのテスト
```bash
node test-user-feed.js
```

### 全投稿フィード取得エンドポイントのテスト
```bash
node test-posts-feed.js
```

### コメント作成エンドポイントのテスト
```bash
node test-comment-create.js
```

### コメント一覧取得エンドポイントのテスト
```bash
node test-comment-retrieve.js
```

### いいね作成エンドポイントのテスト
```bash
node test-like-create.js
```

### いいね取得エンドポイントのテスト
```bash
node test-like-retrieve.js
```

### ゲーム生成エンドポイントのテスト
```bash
node test-game-generate.js
```
## データベーステーブル

このエンドポイントは以下のSupabaseテーブルを使用します：

### families テーブル
- `name` (string): ファミリー名
- `family_id` (string): ファミリーID

### users テーブル  
- `user_id` (uuid): ユーザーID（自動生成）
- `family_id` (string): ファミリーID
- `username` (string): ユーザー名
- `role` (string): 役割
- `icon_emoji` (string): アイコン絵文字

### posts テーブル
- `post_id` (uuid): 投稿ID（自動生成）
- `family_id` (string): ファミリーID
- `user_id` (uuid): ユーザーID
- `text` (string): 投稿テキスト
- `image_url` (string): 画像URL（オプション）

### post_comments テーブル
- `comment_id` (uuid): コメントID（自動生成）
- `post_id` (uuid): 投稿ID
- `user_id` (uuid): ユーザーID
- `text` (string): コメントテキスト
- `created_at` (timestamp): 作成日時（自動生成）

### post_likes テーブル
- `id` (uuid): いいねID（自動生成）
- `post_id` (uuid): 投稿ID
- `user_id` (uuid): ユーザーID
- `created_at` (timestamp): 作成日時（自動生成）
