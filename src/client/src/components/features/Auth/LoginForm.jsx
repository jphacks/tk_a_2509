// client/src/components/features/Auth/LoginForm.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../ui/Input'; // 以前作成した部品
import Button from '../../ui/Button'; // 以前作成した部品
import { loginUser } from '../../../services/auth'; // 作成したばかりのAPI関数
import { useFamily } from '../../../contexts/FamilyContext';

function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUserId, setFamilyId } = useFamily();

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
      // サーバの返却構造に合わせて userId / familyId を抽出して context に保存
      const returnedUserId = userData?.data?.user?.user_id || userData?.user?.user_id || userData?.user_id || userData?.data?.user_id;
      const returnedFamilyId = userData?.data?.family?.family_id || userData?.data?.user?.family_id || userData?.family?.family_id || userData?.family_id || userData?.user?.family_id;
      if (returnedUserId) {
        try { setUserId(returnedUserId); } catch (e) { }
      }
      if (returnedFamilyId) {
        try { setFamilyId(returnedFamilyId); } catch (e) { }
      }
      // familyId があればタイムラインへ遷移
      if (returnedFamilyId) navigate(`/timeline/${returnedFamilyId}`);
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