import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useFamily } from '../contexts/FamilyContext';
import axios from 'axios';

// localStorage key helper for liked posts per user
const likedKeyFor = (userId) => `likedPosts:${userId}`;
function loadLikedSet(userId) {
  if (!userId) return new Set();
  try {
    const raw = window.localStorage.getItem(likedKeyFor(userId));
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return new Set(Array.isArray(arr) ? arr : []);
  } catch (e) { return new Set(); }
}
function saveLikedSet(userId, set) {
  if (!userId) return; try { window.localStorage.setItem(likedKeyFor(userId), JSON.stringify(Array.from(set))); } catch (e) {}
}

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
    margin: '30px auto 8px',
    boxShadow: '0 6px 20px rgba(0,0,0,0.12)'
  };

  const nameStyle = { fontSize: 22, fontWeight: 700, marginTop: 6 };
  const subStyle = { fontSize: 14, color: 'rgba(255,255,255,0.9)', marginTop: 6 };

  const stats = { display: 'flex', justifyContent: 'center', gap: 12, marginTop: 12, fontSize: 12, color: 'rgba(255,255,255,0.95)' };

  const body = { flex: 1, overflowY: 'auto', padding: '12px 16px 120px' };

  const { userId: ctxUserId } = useFamily();

  async function toggleLike(postId) {
    const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
    if (!currentUserId) { alert('ユーザーが設定されていません。'); return; }
    const prev = posts.find(p => p.id === postId);
    if (!prev || prev.liked) return;
    setPosts((ps) => ps.map(p => p.id === postId ? { ...p, liked: true, likes: (p.likes || 0) + 1 } : p));
    const likedSet = loadLikedSet(currentUserId);
    likedSet.add(postId);
    saveLikedSet(currentUserId, likedSet);
    try {
      await axios.post(`/api/posts/${postId}/likes`, { user_id: currentUserId });
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) return;
      const rollback = loadLikedSet(currentUserId);
      rollback.delete(postId);
      saveLikedSet(currentUserId, rollback);
      setPosts((ps) => ps.map(p => p.id === postId ? { ...p, liked: false, likes: Math.max(0, (p.likes || 1) - 1) } : p));
      console.error('Failed to persist like', err.response?.data || err.message || err);
      alert('いいねの反映に失敗しました。');
    }
  }

  // コメント表示/投稿 (サーバ永続化)
  const [showComments, setShowComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  async function toggleComments(postId) {
    const willShow = !showComments[postId];
    if (willShow) {
      try {
        const resp = await axios.get(`/api/posts/${postId}/comments`);
        const comments = (resp.data?.data?.comments || []).map(c => ({ id: c.comment_id, author: c.user.username, text: c.text, time: c.created_at }));
        setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments } : p));
      } catch (err) {
        console.error('Failed to load comments', err.response?.data || err.message || err);
      }
    }
    setShowComments((s) => ({ ...s, [postId]: willShow }));
  }

  async function addComment(postId) {
    const text = (commentInput[postId] || '').trim();
    if (!text) return;
    const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
    if (!currentUserId) { alert('ユーザーが設定されていません。'); return; }
    const temp = { id: `temp-${Date.now()}`, author: 'あなた', text, time: '今' };
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...(p.comments || []), temp] } : p));
    setCommentInput((c) => ({ ...c, [postId]: '' }));
    setShowComments((s) => ({ ...s, [postId]: true }));
    try {
      const resp = await axios.post(`/api/posts/${postId}/comments`, { user_id: currentUserId, text });
      const created = resp.data?.data?.comment;
      const user = resp.data?.data?.user;
      const formatted = created ? { id: created.comment_id, author: user?.username || 'あなた', text: created.text, time: created.created_at } : null;
      if (formatted) {
        setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...(p.comments || []).filter(c => !String(c.id).startsWith('temp-')), formatted] } : p));
      }
    } catch (err) {
      console.error('Failed to post comment', err.response?.data || err.message || err);
      alert('コメントの送信に失敗しました。');
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: (p.comments || []).filter(c => !String(c.id).startsWith('temp-')) } : p));
    }
  }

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
        // merge client liked set
        const currentUserId = persistedUserId || null;
        const clientLiked = loadLikedSet(currentUserId);
        const postsList = Array.isArray(data.posts) ? data.posts.map(p => {
          const baseLikes = (p.likes_count || p.likes || 0);
          const serverLiked = !!p.liked;
          const clientHas = clientLiked.has(p.post_id);
          const liked = serverLiked || clientHas;
          const likes = baseLikes + (clientHas && !serverLiked ? 1 : 0);
          return {
            id: p.post_id,
            text: p.text,
            image_url: p.image_url,
            time: p.created_at,
            likes,
            liked,
            comments: p.comments || []
          };
        }) : [];
        setPosts(postsList);

        // クライアント側で各投稿のコメントを並列取得して posts に添付する
        (async () => {
          try {
            const postIds = postsList.map(p => p.id).filter(Boolean);
            if (postIds.length > 0) {
              const promises = postIds.map(id =>
                axios.get(`/api/posts/${id}/comments`)
                  .then(r => ({ id, comments: (r.data?.data?.comments || []).map(c => ({ id: c.comment_id, author: c.user.username, text: c.text, time: c.created_at })) }))
                  .catch(() => ({ id, comments: [] }))
              );
              const results = await Promise.all(promises);
              const commentsMap = results.reduce((acc, cur) => { acc[cur.id] = cur.comments; return acc; }, {});
              setPosts((prev) => prev.map(p => ({ ...p, comments: commentsMap[p.id] || [] })));
            }
          } catch (e) {
            console.error('Failed to fetch comments for profile posts', e.response?.data || e.message || e);
          }
        })();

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
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--color-surface, #fff)' }}>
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
        </div>
  </header>

  <main style={body}>
        {/* ユーザーの投稿一覧 */}
        {posts.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#666', padding: 40 }}>まだ投稿がありません</div>
        ) : (
          posts.map((p) => (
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
              <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}>
                <button
                  onClick={() => toggleLike(p.id)}
                  aria-pressed={!!p.liked}
                  title={p.liked ? 'いいね済み' : 'いいね'}
                  disabled={!!p.liked}
                  style={{
                    background: p.liked ? 'rgba(255,0,0,0.08)' : 'transparent',
                    border: 'none',
                    cursor: p.liked ? 'default' : 'pointer',
                    color: p.liked ? 'var(--color-primary)' : 'inherit',
                    padding: '6px 10px',
                    borderRadius: 8,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: 16 }}>{p.liked ? '❤️' : '🤍'}</span>
                </button>
                <button onClick={() => toggleComments(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>💬 {(p.comments || []).length}</button>
              </div>
              {showComments[p.id] && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 8 }}>
                    {(p.comments || []).length === 0 ? <div style={{ color: '#666' }}>まだコメントがありません</div> : (p.comments || []).map((c) => (
                      <div key={c.id} style={{ padding: '6px 8px', borderRadius: 8, background: '#fafafa', marginBottom: 6 }}>
                        <div style={{ fontSize: 13, fontWeight: 700 }}>{c.author} <span style={{ fontSize: 12, color: '#888', fontWeight: 400 }}>・{c.time}</span></div>
                        <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input style={{ width: '100%', padding: '8px 12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' }} placeholder="コメントを追加" value={commentInput[p.id] || ''} onChange={(e) => setCommentInput((s) => ({ ...s, [p.id]: e.target.value }))} />
                    <div style={{ width: 96, flexShrink: 0 }}>
                      <button style={{ width: '100%', padding: '8px 12px', border: 'none', borderRadius: '6px', background: 'var(--color-primary, #007bff)', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' }} onClick={() => addComment(p.id)}>送信</button>
                    </div>
                  </div>
                </div>
              )}
            </article>
          ))
        )}
      </main>
    </div>
  );
}
