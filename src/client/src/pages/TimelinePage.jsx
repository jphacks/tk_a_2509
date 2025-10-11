import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

export default function TimelinePage() {
  const [posts, setPosts] = useState([
    { id: 1, author: 'パパ', time: '2時間前', text: '息子と公園でキャッチボールをしました🙂\n最初はボールが全然取れなかったけど、だんだん上手になってきました！', likes: 8, liked: false, comments: [ { id: 1, author: 'ママ', text: 'いいね！', time: '1時間前' } ] },
    { id: 2, author: 'パパ', time: '1日前', text: '家族でカレーを作りました🍛\nみんなで作ったカレーは格別に美味しかったです。次は何を作ろうかな？', likes: 12, liked: false, comments: [] }
  ]);

  // サンプルの家族メンバー（実際は API 等から取得）
  const members = [
    { key: 'all', label: '全員', emoji: '👪' },
    { key: 'papa', label: 'パパ', emoji: '👨' },
    { key: 'mama', label: 'ママ', emoji: '👩' },
    { key: 'taro', label: 'たろう', emoji: '👦' },
    { key: 'hanako', label: 'はなこ', emoji: '👧' }
  ];
  const [selectedMember, setSelectedMember] = useState('all');
  const navigate = useNavigate();

  const getEmojiByAuthor = (author) => {
    const m = members.find((x) => x.label === author);
    if (m) return m.emoji;
    // fallback by simple name keywords
    if (author.includes('パパ') || author.includes('父')) return '👨';
    if (author.includes('ママ') || author.includes('母')) return '👩';
    if (author.includes('子') || author.includes('た')) return '👦';
    return '👤';
  };

  const container = { maxWidth: 720, margin: '0 auto', padding: 12 };
  const card = { background: 'white', borderRadius: 8, padding: 12, marginBottom: 12, boxShadow: '0 1px 2px rgba(0,0,0,0.06)' };

  // コメント入力欄や表示の状態を postId 毎に管理
  const [showComments, setShowComments] = useState({});
  const [commentInput, setCommentInput] = useState({});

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

  return (
    <div style={{ background: 'var(--color-surface)', minHeight: '100vh' }}>
      <header style={{ background: 'white', padding: '8px 12px', borderBottom: '1px solid #eee' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontWeight: 700 }}>家族タイムライン</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ background: 'none', border: 'none' }}>⚙️</button>
          </div>
        </div>
      </header>

      <main style={container}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
          {/* メンバーアイコンを横並びに表示 */}
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {members.map((m) => (
              <button
                key={m.key}
                onClick={() => {
                  setSelectedMember(m.key);
                  // ユーザーのプロフィールへ移動（全員は遷移しない）
                  if (m.key !== 'all') navigate(`/account/${m.key}`);
                }}
                aria-label={m.label}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'white',
                  border: selectedMember === m.key ? '2px solid var(--color-primary)' : '1px solid #eee',
                  cursor: 'pointer'
                }}
              >
                <span style={{ fontSize: 20 }}>{m.emoji}</span>
              </button>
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

            {/* アクション: いいね / コメント */}
            <div style={{ display: 'flex', gap: 12, marginTop: 12, alignItems: 'center' }}>
              <button onClick={() => toggleLike(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: p.liked ? 'var(--color-primary)' : 'inherit' }}>❤️ {p.likes}</button>
              <button onClick={() => toggleComments(p.id)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>💬 {p.comments.length}</button>
            </div>

            {/* コメント表示 */}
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
                  <Input placeholder="コメントを追加" value={commentInput[p.id] || ''} onChange={(e) => setCommentInput((s) => ({ ...s, [p.id]: e.target.value }))} />
                  <div style={{ width: 96 }}>
                    <Button onClick={() => addComment(p.id)} type="primary">送信</Button>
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
