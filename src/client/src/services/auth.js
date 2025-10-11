import axios from 'axios';

// ログイン処理を行う関数
// ★このパスはエンドポイント一覧の /api/auth/login に対応します
export const loginUser = async (username, password) => {
  try {
    const response = await axios.post('/api/auth/login', {
      username: username,
      password: password,
    });
    
    // 成功したら、レスポンスデータ（トークンなど）を返す
    return response.data;
  } catch (error) {
    // 失敗した場合はエラーをスロー
    throw new Error(error.response?.data?.message || 'ログインに失敗しました');
  }
};

// 今後、ユーザー登録関数などもここに追加します
// export const registerUser = async (data) => { ... }