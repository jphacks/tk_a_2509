import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFamily } from '../contexts/FamilyContext';
import axios from 'axios';

export default function TimelinePage() {
  // APIから取得するデータのためのStateを定義
  const [familyInfo, setFamilyInfo] = useState(null); // 家族情報（家族名など）
  const [members, setMembers] = useState([]); // 家族メンバーのリスト
  const [loading, setLoading] = useState(true); // ローディング状態
  const [error, setError] = useState(null); // エラー状態

  // URLの :family_id を取得するために useParams を使用
  const params = useParams();
  const { familyId: persistedFamilyId, setFamilyInfo: setCtxFamilyInfo } = useFamily();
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

          const familyPosts = postsData
            .filter(p => memberIds.has(p.user.user_id))
            .map(p => ({
              id: p.post_id,
              author: p.user.username,
              time: p.created_at,
              text: p.text,
              image_url: p.image_url,
              likes: 0,
              liked: false,
              comments: []
            }));

          setPosts(familyPosts);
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


  function toggleLike(postId) {
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p));
  }
  function toggleComments(postId) {
    setShowComments((s) => ({ ...s, [postId]: !s[postId] }));
  }
  function addComment(postId) {
    const text = (commentInput[postId] || '').trim();
    if (!text) return;
    const newComment = { id: Date.now(), author: 'あなた', text, time: '今' };
    setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
    setCommentInput((c) => ({ ...c, [postId]: '' }));
    setShowComments((s) => ({ ...s, [postId]: true }));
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
            <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}>
              <button onClick={() => toggleLike(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.liked ? 'var(--color-primary)' : 'inherit' }}>❤️ {p.likes}</button>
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