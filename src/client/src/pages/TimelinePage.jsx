import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
    const arr = Array.from(set);
    window.localStorage.setItem(likedKeyFor(userId), JSON.stringify(arr));
  } catch (e) {
    // ignore
  }
}

export default function TimelinePage() {
  // APIから取得するデータのためのStateを定義
  const [familyInfo, setFamilyInfo] = useState(null); // 家族情報（家族名など）
  const [members, setMembers] = useState([]); // 家族メンバーのリスト
  const [loading, setLoading] = useState(true); // ローディング状態
  const [error, setError] = useState(null); // エラー状態

  // URLの :family_id を取得するために useParams を使用
  const params = useParams();
  const { familyId: persistedFamilyId, setFamilyInfo: setCtxFamilyInfo, userId: ctxUserId } = useFamily();
  const { family_id } = params;
  // URL の family_id がなければ context/localStorage の familyId を使う
  const effectiveFamilyId = family_id || persistedFamilyId;
  const navigate = useNavigate();

  // --- 投稿データは API から取得する ---
  const [posts, setPosts] = useState([]);
  // ----------------------------------------------------------------

  // コンポーネントがマウントされた時にAPIからデータを取得
  useEffect(() => {
      console.log("現在のFamily ID:", family_id); // 追加
    // family_id がないとAPIを呼べないので何もしない
  if (!effectiveFamilyId) {
    setLoading(false);
    setError('家族IDが見つかりません。');
    return;
  }

    const fetchFamilyData = async () => {
      try {
        setLoading(true);
        // GETリクエストで家族情報を取得
        const response = await axios.get(`/api/families/${effectiveFamilyId}`);
        const data = response.data.data;
        // 家族情報をローカル state とコンテキストに保存（ヘッダー表示用）
        if (data && data.family) {
          setFamilyInfo(data.family);
          if (setCtxFamilyInfo) setCtxFamilyInfo(data.family);
        }

        // APIから取得したメンバーリストの先頭に「全員」を追加
        const formattedMembers = [
          { key: 'all', label: '全員', emoji: '👪' },
          ...data.members.map(m => ({
            key: m.user_id,    // APIのuser_idをkeyに
            label: m.username, // APIのusernameをlabelに
            emoji: m.icon_emoji // APIのicon_emojiをemojiに
          }))
        ];
        setMembers(formattedMembers);

        // --- 追加: サーバの全投稿を取得して、家族メンバーの投稿のみフィルタしてタイムラインに表示 ---
        try {
          // サーバー側は limit を 1..100 の範囲で期待しているため 100 に制限
          const postsResp = await axios.get('/api/posts?limit=100');
          const postsData = postsResp.data?.data?.posts || [];

          // 家族メンバーの user_id リストを作る
          const memberIds = new Set((data.members || []).map(m => m.user_id));

          // クライアント保存済みのいいねセットを取得（userId を優先）
          const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
          const clientLiked = loadLikedSet(currentUserId);

          const familyPosts = postsData
            .filter(p => memberIds.has(p.user.user_id))
            .map(p => {
              const baseLikes = (p.likes_count || p.likes || 0);
              const clientHas = clientLiked.has(p.post_id);
              // サーバが liked を返している場合はそれを尊重し、なければクライアント側でのいいねを反映
              const serverLiked = !!p.liked;
              const liked = serverLiked || clientHas;
              const likes = baseLikes + (clientHas && !serverLiked ? 1 : 0);
              return {
                id: p.post_id,
                author: p.user.username,
                time: p.created_at,
                text: p.text,
                image_url: p.image_url,
                likes,
                liked,
                comments: []
              };
            });

          setPosts(familyPosts);

          // クライアント側で各投稿のコメントを並列取得して posts に添付する（サーバは変更しない）
          try {
            const postIds = familyPosts.map(p => p.id).filter(Boolean);
            if (postIds.length > 0) {
              const commentPromises = postIds.map(id =>
                axios.get(`/api/posts/${id}/comments`)
                  .then(r => ({ id, comments: (r.data?.data?.comments || []).map(c => ({ id: c.comment_id, author: c.user.username, text: c.text, time: c.created_at })) }))
                  .catch(() => ({ id, comments: [] }))
              );
              const results = await Promise.all(commentPromises);
              const commentsMap = results.reduce((acc, cur) => { acc[cur.id] = cur.comments; return acc; }, {});
              setPosts((prev) => prev.map(p => ({ ...p, comments: commentsMap[p.id] || [] })));
            }
          } catch (e) {
            console.error('Failed to fetch comments for posts', e.response?.data || e.message || e);
          }
        } catch (e) {
          // Axios のエラー詳細を見やすく出力
          console.error('Failed to fetch posts for timeline', e.response?.data || e.message || e);
        }

      } catch (err) {
        console.error('家族情報の取得に失敗しました:', err);
        setError('データの読み込みに失敗しました。時間をおいて再度お試しください。');
      } finally {
        setLoading(false);
      }
    };

    fetchFamilyData();
  }, [effectiveFamilyId]); // effectiveFamilyId が変更されたら再取得する

  const [selectedMember, setSelectedMember] = useState('all');

  const getEmojiByAuthor = (author) => {
    // APIから取得したmembersリストから絵文字を探す
    const m = members.find((x) => x.label === author);
    if (m) return m.emoji;
    // 見つからない場合のフォールバック
    if (author.includes('パパ') || author.includes('父')) return '👨';
    if (author.includes('ママ') || author.includes('母')) return '👩';
    return '👤';
  };

  // --- スタイル定義やいいね・コメント関連の関数 ---
  const container = { maxWidth: 720, margin: '0 auto', padding: 12 };
  const card = { background: 'white', borderRadius: 8, padding: 12, marginBottom: 12, boxShadow: '0 1px 2px rgba(0,0,0,0.06)' };
  const [showComments, setShowComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

  // ★ Button と Input の代わりになるスタイルを定義
  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '6px',
    fontSize: '14px',
    boxSizing: 'border-box',
  };

  const buttonPrimaryStyle = {
    width: '100%',
    padding: '8px 12px',
    border: 'none',
    borderRadius: '6px',
    background: 'var(--color-primary, #007bff)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 'bold',
  };


  async function toggleLike(postId) {
    // client-side one-shot like with persistence
    const currentUserId = ctxUserId || window.localStorage.getItem('userId') || null;
    if (!currentUserId) {
      alert('ユーザーが設定されていません。いいねするにはアカウントを作成/参加してください。');
      return;
    }

    // get current state
    const prev = posts.find(p => p.id === postId);
    if (!prev) return;
    if (prev.liked) return; // already liked

    // optimistic update
    setPosts((ps) => ps.map(p => p.id === postId ? { ...p, liked: true, likes: (p.likes || 0) + 1 } : p));

    // update local storage liked set
    const likedSet = loadLikedSet(currentUserId);
    likedSet.add(postId);
    saveLikedSet(currentUserId, likedSet);

    // send to server, but if it fails (except 409) rollback local change
    try {
      await axios.post(`/api/posts/${postId}/likes`, { user_id: currentUserId });
    } catch (err) {
      const status = err.response?.status;
      if (status === 409) {
        // already exists on server, fine
        return;
      }
      // rollback
      const rollbackSet = loadLikedSet(currentUserId);
      rollbackSet.delete(postId);
      saveLikedSet(currentUserId, rollbackSet);
      setPosts((ps) => ps.map(p => p.id === postId ? { ...p, liked: false, likes: Math.max(0, (p.likes || 1) - 1) } : p));
      console.error('Failed to persist like', err.response?.data || err.message || err);
      alert('いいねの反映に失敗しました。');
    }
  }
  async function toggleComments(postId) {
    const willShow = !showComments[postId];
    if (willShow) {
      // fetch comments from server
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
    if (!currentUserId) {
      alert('ユーザーが設定されていません。コメントするにはアカウントを作成/参加してください。');
      return;
    }
    // optimistic local update (show immediately)
    const tempComment = { id: `temp-${Date.now()}`, author: 'あなた', text, time: '今' };
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...(p.comments || []), tempComment] } : p));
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
      // rollback optimistic temp comment
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: (p.comments || []).filter(c => !String(c.id).startsWith('temp-')) } : p));
    }
  }
  // --- ここまで ---

  // ローディング中の表示
  if (loading) {
    return <div style={{ textAlign: 'center', padding: 40 }}>読み込み中...</div>;
  }

  // エラー発生時の表示
  if (error) {
    return <div style={{ textAlign: 'center', padding: 40, color: 'red' }}>{error}</div>;
  }

  return (
    <div style={{ background: 'var(--color-surface)', minHeight: '100vh' }}>
      <header style={{ background: 'white', padding: '8px 12px', borderBottom: '1px solid #eee' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 700 }}>{familyInfo ? `${familyInfo.name}のタイムライン` : 'タイムライン'}</div>
          <div style={{ display: 'flex', gap: 8 }} />
        </div>
      </header>

<main style={container}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12, overflowX: 'auto', paddingBottom: 8 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'start' }}>
            {members.map((m) => (
              <div key={m.key} style={{ textAlign: 'center', flexShrink: 0 }}>
                <button
                  onClick={() => {
                    setSelectedMember(m.key);
                    if (m.key !== 'all') navigate(`/account/${m.key}`);
                  }}
                  aria-label={m.label}
                  style={{
                    width: 56, // 少し大きくしました
                    height: 56,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: 'white',
                    border: selectedMember === m.key ? '3px solid var(--color-primary, #007bff)' : '1px solid #eee',
                    cursor: 'pointer',
                    marginBottom: 4, // 名前との間に少しスペース
                  }}
                >
                  <span style={{ fontSize: 28 }}>{m.emoji}</span>
                </button>
                {/* ⭐ 追加: ユーザーネームを表示 */}
                <div style={{ fontSize: 11, color: '#444', fontWeight: 600 }}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        {posts.map((p) => (
          <article key={p.id} style={card}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' }}>
                <span style={{ fontSize: 20 }}>{getEmojiByAuthor(p.author)}</span>
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>{p.author}</div>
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
                  transition: 'transform 120ms ease, background-color 160ms ease'
                }}
              >
                <span style={{ fontSize: 16 }}>{p.liked ? '❤️' : '🤍'}</span>
              </button>
              <button onClick={() => toggleComments(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>💬 {p.comments.length}</button>
            </div>
            {showComments[p.id] && (
              <div style={{ marginTop: 12 }}>
                <div style={{ marginBottom: 8 }}>
                  {p.comments.length === 0 ? <div style={{ color: '#666' }}>まだコメントがありません</div> : p.comments.map((c) => (
                    <div key={c.id} style={{ padding: '6px 8px', borderRadius: 8, background: '#fafafa', marginBottom: 6 }}>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{c.author} <span style={{ fontSize: 12, color: '#888', fontWeight: 400 }}>・{c.time}</span></div>
                      <div style={{ whiteSpace: 'pre-wrap' }}>{c.text}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {/* ★ Inputコンポーネントをstyled inputに置き換え */}
                  <input style={inputStyle} placeholder="コメントを追加" value={commentInput[p.id] || ''} onChange={(e) => setCommentInput((s) => ({ ...s, [p.id]: e.target.value }))} />
                  <div style={{ width: 96, flexShrink: 0 }}>
                    {/* ★ Buttonコンポーネントをstyled buttonに置き換え */}
                    <button style={buttonPrimaryStyle} onClick={() => addComment(p.id)}>送信</button>
                  </div>
                </div>
              </div>
            )}
          </article>
        ))}
      </main>
    </div>
  );
}