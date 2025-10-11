import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function AccountPage() {
  const { userId } = useParams();
  const navigate = useNavigate();

  // APIから取得するユーザーデータを格納するState
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ダミーデータ（APIからの取得が失敗した場合のフォールバック）
  const defaultUser = { 
    username: `ユーザー (${userId ? userId.substring(0, 5) : 'N/A'}...)`, 
    role: '家族メンバー', 
    icon_emoji: '👤',
    posts: 0,
    photos: 0, 
    joined: 'N/A',
    feed: []
  };

    useEffect(() => {
    if (!userId) {
      setError('ユーザーIDが見つかりません。');
      setLoading(false);
      return;
    }

        const fetchUserData = async () => {
      try {
        setLoading(true);
        // APIからユーザー情報を取得
        const response = await axios.get(`/api/users/${userId}/feed`);
        
        // APIレスポンス構造: response.data.data.user と response.data.data.posts を想定
        const apiUser = response.data.data.user || {}; 
        const apiPosts = response.data.data.posts || []; 

        // 統計情報を含めてマージ
        const userWithStats = {
          // APIから取得できたデータと、デフォルト値をマージ
          username: apiUser.username || defaultUser.username,
          role: apiUser.role || defaultUser.role,
          icon_emoji: apiUser.icon_emoji || defaultUser.icon_emoji,
          posts: apiPosts.length, // 投稿数をカウント
          photos: apiPosts.filter(p => p.image_url).length, // 画像付き投稿をカウント
          feed: apiPosts, // 投稿リスト
          joined: defaultUser.joined,
        };

        setUserData(userWithStats);

      } catch (err) {
        console.error('ユーザー情報の取得に失敗しました:', err);
        // APIエラーの場合、デフォルトユーザーで表示
        setUserData(defaultUser); 
        setError('プロフィール情報の読み込みに失敗しました。');
      } finally {
        setLoading(false);
      }
    };
    fetchUserData();
  }, [userId]); 

  // レンダリング前に、表示に使う user オブジェクトを確定させる
  const user = userData || defaultUser;

  // ローディング中、またはエラー発生時の表示
  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40, background: 'var(--color-surface, #f5f5f5)', minHeight: '100vh' }}>読み込み中...</div>;
  }


  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-surface, #f5f5f5)' }}>
      <header style={{ background: 'white', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', padding: '0' }}>←</button>
        <div style={{ textAlign: 'center', fontWeight: 700 }}>{user.username}</div>
      </header>

      <main style={{ padding: 12 }}>
        {/* エラーメッセージ表示 */}
        {error && <div style={{ color: 'red', textAlign: 'center', marginBottom: 16 }}>{error}</div>}

        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: 40, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <span style={{ fontSize: 36 }}>{user.icon_emoji}</span>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{user.username}</div>
            <div style={{ color: '#666' }}>{user.role}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 12 }}>
              <div>役割: <strong>{user.role}</strong></div>
              <div>投稿: <strong>{user.posts}</strong></div>
              <div>写真: <strong>{user.photos}</strong></div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <h3>投稿</h3>
          {user.feed && user.feed.length > 0 ? (
                user.feed.map(post => (
                    <div key={post.post_id} style={{ padding: '8px 0', borderBottom: '1px solid #eee' }}>
                        <div style={{ fontSize: 14, whiteSpace: 'pre-wrap' }}>{post.text}</div>
                        <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>{new Date(post.created_at).toLocaleDateString('ja-JP')}</div>
                    </div>
                ))
            ) : (
                <div style={{ color: '#666' }}>まだ投稿がありません。</div>
            )}
        </div>
      </main>
    </div>
  );
}