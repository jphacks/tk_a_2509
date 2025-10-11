// client/src/components/features/Auth/LoginForm.jsx

import React, { useState } from 'react';
import Input from '../../ui/Input'; // 以前作成した部品
import Button from '../../ui/Button'; // 以前作成した部品
import { loginUser } from '../../../services/auth'; // 作成したばかりのAPI関数

function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // フォームのデフォルト動作（ページ遷移）を停止

    if (!username || !password) {
      setError('ユーザー名とパスワードを入力してください。');
      return;
    }
    
    setError(null);
    setLoading(true);

    try {
      const userData = await loginUser(username, password);
      // ★ ログイン成功！
      console.log('ログイン成功:', userData);
      // 今後は、ここで状態管理（Redux/Context）にユーザー情報を保存し、タイムラインなどに遷移します。
      alert('ログインに成功しました！'); 

    } catch (err) {
      // ログイン失敗
      setError(err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: '20px', backgroundColor: '#fff' }}>
      {error && <p style={{ color: 'red', marginBottom: '15px' }}>{error}</p>}
      
      <Input
        label="ユーザー名"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="ユーザー名またはメールアドレス"
        required
      />

      <Input
        label="パスワード"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="パスワード"
        required
      />

      <Button type="primary" disabled={loading}>
        {loading ? 'ログイン中...' : 'ログイン'}
      </Button>
    </form>
  );
}

export default LoginForm;