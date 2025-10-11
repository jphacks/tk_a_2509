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
  "user_name": "tanaka_taro", 
  "role": "father",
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
      "role": "father",
      "icon_emoji": "👨‍👩‍👧‍👦"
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
  "user_name": "sato_hanako", 
  "role": "daughter",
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
      "username": "sato_hanako",
      "role": "daughter",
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
