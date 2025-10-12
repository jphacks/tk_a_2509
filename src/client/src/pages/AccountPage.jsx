import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  } catch (e) {
    return new Set();
  }
}
function saveLikedSet(userId, set) {
  if (!userId) return;
  try {
    window.localStorage.setItem(likedKeyFor(userId), JSON.stringify(Array.from(set)));
  } catch (e) {}
}

export default function AccountPage() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { userId: ctxUserId } = useFamily();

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

        // Merge client-side liked set
        const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
        const clientLiked = loadLikedSet(currentUserId);

        const postsList = apiPosts.map(p => {
          const baseLikes = (p.likes_count || p.likes || 0);
          const serverLiked = !!p.liked;
          const clientHas = clientLiked.has(p.post_id);
          const liked = serverLiked || clientHas;
          const likes = baseLikes + (clientHas && !serverLiked ? 1 : 0);
          return {
            post_id: p.post_id,
            text: p.text,
            image_url: p.image_url,
            created_at: p.created_at,
            likes,
            liked,
            comments: p.comments || []
          };
        });

        // 統計情報を含めてマージ
        const userWithStats = {
          username: apiUser.username || defaultUser.username,
          role: apiUser.role || defaultUser.role,
          icon_emoji: apiUser.icon_emoji || defaultUser.icon_emoji,
          posts: postsList.length,
          photos: postsList.filter(p => p.image_url).length,
          feed: postsList,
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

  // 投稿一覧を state にして、Timeline と同様の操作を加えられるようにする
  const [posts, setPosts] = useState(user.feed || []);
  const [showComments, setShowComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  // userData が更新されたら posts を更新
  useEffect(() => {
    const list = (userData && userData.feed) ? userData.feed : [];
    setPosts(list);

    // クライアント側で各投稿のコメントを並列取得して posts に添付する
    (async () => {
      try {
        const postIds = list.map(p => p.post_id).filter(Boolean);
        if (postIds.length > 0) {
          const promises = postIds.map(id =>
            axios.get(`/api/posts/${id}/comments`)
              .then(r => ({ id, comments: (r.data?.data?.comments || []).map(c => ({ id: c.comment_id, author: c.user.username, text: c.text, time: c.created_at })) }))
              .catch(() => ({ id, comments: [] }))
          );
          const results = await Promise.all(promises);
          const commentsMap = results.reduce((acc, cur) => { acc[cur.id] = cur.comments; return acc; }, {});
          setPosts((prev) => prev.map(p => ({ ...p, comments: commentsMap[p.post_id] || [] })));
        }
      } catch (e) {
        console.error('Failed to fetch comments for account posts', e.response?.data || e.message || e);
      }
    })();
  }, [userData]);

  // スタイル共有
  const container = { padding: 12 };
  const card = { background: 'white', borderRadius: 8, padding: 12, marginBottom: 12, boxShadow: '0 1px 2px rgba(0,0,0,0.06)' };
  const inputStyle = { width: '100%', padding: '8px 12px', border: '1px solid #ccc', borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box' };
  const buttonPrimaryStyle = { width: '100%', padding: '8px 12px', border: 'none', borderRadius: '6px', background: 'var(--color-primary, #007bff)', color: 'white', cursor: 'pointer', fontSize: '14px', fontWeight: 'bold' };

  async function toggleLike(postId) {
    const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
    if (!currentUserId) { alert('ユーザーが設定されていません。'); return; }
    const prev = posts.find(p => p.post_id === postId);
    if (!prev || prev.liked) return;
    // optimistic
    setPosts((ps) => ps.map(p => p.post_id === postId ? { ...p, liked: true, likes: (p.likes || 0) + 1 } : p));
    const likedSet = loadLikedSet(currentUserId);
    likedSet.add(postId);
    saveLikedSet(currentUserId, likedSet);
    try {
      await axios.post(`/api/posts/${postId}/likes`, { user_id: currentUserId });
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) return;
      // rollback
      const rollback = loadLikedSet(currentUserId);
      rollback.delete(postId);
      saveLikedSet(currentUserId, rollback);
      setPosts((ps) => ps.map(p => p.post_id === postId ? { ...p, liked: false, likes: Math.max(0, (p.likes || 1) - 1) } : p));
      console.error('Failed to persist like', err.response?.data || err.message || err);
      alert('いいねの反映に失敗しました。');
    }
  }
  async function toggleComments(postId) {
    const willShow = !showComments[postId];
    if (willShow) {
      try {
        const resp = await axios.get(`/api/posts/${postId}/comments`);
        const comments = (resp.data?.data?.comments || []).map(c => ({ id: c.comment_id, author: c.user.username, text: c.text, time: c.created_at }));
        setPosts((prev) => prev.map((p) => p.post_id === postId ? { ...p, comments } : p));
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
    setPosts((prev) => prev.map((p) => p.post_id === postId ? { ...p, comments: [...(p.comments || []), temp] } : p));
    setCommentInput((c) => ({ ...c, [postId]: '' }));
    setShowComments((s) => ({ ...s, [postId]: true }));
    try {
      const resp = await axios.post(`/api/posts/${postId}/comments`, { user_id: currentUserId, text });
      const created = resp.data?.data?.comment;
      const user = resp.data?.data?.user;
      const formatted = created ? { id: created.comment_id, author: user?.username || 'あなた', text: created.text, time: created.created_at } : null;
      if (formatted) {
        setPosts((prev) => prev.map((p) => p.post_id === postId ? { ...p, comments: [...(p.comments || []).filter(c => !String(c.id).startsWith('temp-')), formatted] } : p));
      }
    } catch (err) {
      console.error('Failed to post comment', err.response?.data || err.message || err);
      alert('コメントの送信に失敗しました。');
      setPosts((prev) => prev.map((p) => p.post_id === postId ? { ...p, comments: (p.comments || []).filter(c => !String(c.id).startsWith('temp-')) } : p));
    }
  }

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
              <div>投稿: <strong>{user.posts}</strong></div>
              <div>写真: <strong>{user.photos}</strong></div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <h3>投稿</h3>
          {posts && posts.length > 0 ? (
            posts.map((post) => (
              <article key={post.post_id} style={card}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                    <span style={{ fontSize: 20 }}>{user.icon_emoji}</span>
                  </div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{user.username}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-muted)' }}>{new Date(post.created_at).toLocaleString('ja-JP')}</div>
                  </div>
                </div>
                <div style={{ whiteSpace: 'pre-wrap' }}>{post.text}</div>
                {post.image_url && (
                  <div style={{ marginTop: 8 }}>
                    <img src={post.image_url} alt="post" style={{ width: '100%', borderRadius: 8 }} />
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}>
                  <button
                    onClick={() => toggleLike(post.post_id)}
                    aria-pressed={!!post.liked}
                    title={post.liked ? 'いいね済み' : 'いいね'}
                    style={{
                      background: post.liked ? 'rgba(255,0,0,0.08)' : 'transparent',
                      border: 'none',
                      cursor: post.liked ? 'default' : 'pointer',
                      color: post.liked ? 'var(--color-primary)' : 'inherit',
                      padding: '6px 10px',
                      borderRadius: 8,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <span style={{ fontSize: 16 }}>{post.liked ? '❤️' : '🤍'}</span>
                  </button>
                  <button onClick={() => toggleComments(post.post_id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>💬 {(post.comments || []).length}</button>
                </div>
                {showComments[post.post_id] && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ marginBottom: 8 }}>
                      {(post.comments || []).length === 0 ? <div style={{ color: '#666' }}>まだコメントがありません</div> : (post.comments || []).map((c) => (
                        <div key={c.id} style={{ padding: '6px 8px', borderRadius: 8, background: '#fafafa', marginBottom: 6 }}>
                          <div style={{ fontSize: 13, fontWeight: 700 }}>{c.author} <span style={{ fontSize: 12, color: '#888', fontWeight: 400 }}>・{c.time}</span></div>
                          <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                      <input style={inputStyle} placeholder="コメントを追加" value={commentInput[post.post_id] || ''} onChange={(e) => setCommentInput((s) => ({ ...s, [post.post_id]: e.target.value }))} />
                      <div style={{ width: 96, flexShrink: 0 }}>
                        <button style={buttonPrimaryStyle} onClick={() => addComment(post.post_id)}>送信</button>
                      </div>
                    </div>
                  </div>
                )}
              </article>
            ))
          ) : (
            <div style={{ color: '#666' }}>まだ投稿がありません。</div>
          )}
        </div>
      </main>
    </div>
  );
}