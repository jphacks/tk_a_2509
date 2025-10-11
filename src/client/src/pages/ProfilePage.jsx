import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useFamily } from '../contexts/FamilyContext';
import axios from 'axios';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { userId: paramUserId } = useParams();
  const { userId: persistedUserId } = useFamily();
  const { userProfile, setUserProfile } = useFamily();

  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const header = {
    background: 'var(--color-primary)',
    color: 'white',
    padding: '36px 16px 56px',
    textAlign: 'center',
    position: 'relative'
  };

  const avatarWrapper = {
    width: 96,
    height: 96,
    borderRadius: '50%',
    background: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '-56px auto 8px',
    boxShadow: '0 6px 20px rgba(0,0,0,0.12)'
  };

  const nameStyle = { fontSize: 22, fontWeight: 700, marginTop: 6 };
  const subStyle = { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 6 };

  const stats = { display: 'flex', justifyContent: 'center', gap: 12, marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,0.95)' };

  const body = { padding: '12px 16px 120px' };

  useEffect(() => {
    const effectiveUserId = paramUserId || persistedUserId;
    if (!effectiveUserId) {
      setError('ユーザーIDが見つかりません');
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        setLoading(true);
        // API からユーザー情報と投稿を取得する（users/:user_id/feed を利用）
        const resp = await axios.get(`/api/users/${effectiveUserId}/feed`);
        const data = resp.data?.data || {};
        // API の shape に合わせて user 情報を組み立てる
        const profile = {
          user_id: data.user?.user_id || effectiveUserId,
          username: data.user?.username || data.user?.user_name || effectiveUserId,
          role: data.user?.role || '',
          icon_emoji: data.user?.icon_emoji || null,
          postsCount: Array.isArray(data.posts) ? data.posts.length : 0,
          joined: data.user?.created_at || ''
        };
        // posts を state に
        const postsList = Array.isArray(data.posts) ? data.posts.map(p => ({
          id: p.post_id,
          text: p.text,
          image_url: p.image_url,
          time: p.created_at
        })) : [];
        setPosts(postsList);

        // icon_emoji が無い場合は family のメンバー一覧から探す
        if (!profile.icon_emoji) {
          const familyId = data.user?.family_id;
          if (familyId) {
            try {
              const famResp = await axios.get(`/api/families/${familyId}`);
              const famData = famResp.data?.data || {};
              const found = (famData.members || []).find(m => m.user_id === profile.user_id);
              if (found) {
                profile.icon_emoji = found.icon_emoji || profile.icon_emoji || '👤';
                profile.role = profile.role || found.role || profile.role;
              }
            } catch (e) {
              // family fetch failed -> ignore and keep defaults
              console.warn('Failed to fetch family members for icon fallback', e.response?.data || e.message || e);
              profile.icon_emoji = profile.icon_emoji || '👤';
            }
          } else {
            profile.icon_emoji = '👤';
          }
        }

        setUser(profile);
        // コンテキストにも保存してアイコンやロールを保持
        try {
          if (setUserProfile) setUserProfile({ username: profile.username, role: profile.role, icon_emoji: profile.icon_emoji });
        } catch (e) {
          // ignore
        }
      } catch (e) {
        console.error('Failed to fetch user profile', e.response?.data || e.message || e);
        setError('ユーザー情報の取得に失敗しました。');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [paramUserId, persistedUserId]);

  if (loading) return <div style={{ textAlign: 'center', padding: 40 }}>読み込み中...</div>;
  if (error) return <div style={{ textAlign: 'center', padding: 40, color: 'red' }}>{error}</div>;

  return (
    <div>
      <header style={header}>
  <div style={{ width: 28, position: 'absolute', left: 12, top: 12 }} />
  <div style={{ width: 28, position: 'absolute', right: 12, top: 12 }} />

        <div style={avatarWrapper}>
          <div style={{ fontSize: 36 }}>{(user?.icon_emoji) || (userProfile?.icon_emoji) || '👤'}</div>
        </div>

  <div style={nameStyle}>{user?.username || userProfile?.username || '名無し'}</div>
  <div style={subStyle}>{user?.role || userProfile?.role || ''}</div>

        <div style={stats}>
          <div>投稿数: <strong>{user?.postsCount ?? 0}</strong></div>
          <div>参加日: <strong>{user?.joined || '-'}</strong></div>
        </div>
      </header>

      <main style={body}>
        {/* ユーザーの投稿一覧 */}
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', padding: 40 }}>まだ投稿がありません</div>
        ) : (
          posts.map(p => (
            <article key={p.id} style={{ background: 'white', borderRadius: 8, padding: 12, marginBottom: 12, boxShadow: '0 1px 2px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                  <span style={{ fontSize: 20 }}>{user?.icon_emoji || '👤'}</span>
                </div>
                <div>
                  <div style={{ fontWeight: 700 }}>{user?.username || '名無し'}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{p.time}</div>
                </div>
              </div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{p.text}</div>
              {p.image_url && (
                <div style={{ marginTop: 8 }}>
                  <img src={p.image_url} alt="post" style={{ width: '100%', borderRadius: 8 }} />
                </div>
              )}
            </article>
          ))
        )}
      </main>
    </div>
  );
}
