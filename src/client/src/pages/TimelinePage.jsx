// client/src/pages/TimelinePage.jsx

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// 家族メンバーの定義
const members = [
  { key: 'all', label: '全員', emoji: '👪' },
  { key: 'papa', label: 'パパ', emoji: '👨‍🦰' },
  { key: 'mama', label: 'ママ', emoji: '👩‍🦰' },
  { key: 'taro', label: 'たろう', emoji: '👦' },
  { key: 'hanako', label: 'はなこ', emoji: '👧' }
];

// --- 投稿コンポーネント ---
// 投稿データ(post)の内容によって見た目を切り替える
function Post({ post, onNavigate, onLike, onComment }) {
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');

  const handleAddComment = () => {
    onComment(post.id, commentInput);
    setCommentInput('');
    setShowComments(true);
  };

  const authorMember = members.find(m => m.label === post.author.name);
  const authorKey = authorMember ? authorMember.key : post.author.name.toLowerCase();

  const hasImage = !!post.imageUrl;
  const cardStyle = hasImage ? stylishCardStyle : simpleCardStyle;
  const headerStyle = hasImage ? stylishHeaderStyle : simpleHeaderStyle;
  const avatarStyle = hasImage ? stylishAvatarStyle : simpleAvatarStyle;
  const bodyStyle = hasImage ? stylishBodyStyle : simpleBodyStyle;
  const actionsStyle = hasImage ? stylishActionsStyle : simpleActionsStyle;
  const actionButtonStyle = hasImage ? stylishActionButtonStyle : simpleActionButtonStyle;

  return (
    <article style={cardStyle}>
      <div style={headerStyle}>
        <button onClick={() => onNavigate(`/account/${authorKey}`)} style={postAuthorButtonStyle}>
          <div style={avatarStyle}>{post.author.avatar}</div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: hasImage ? '16px' : '15px' }}>{post.author.name}</div>
            <div style={{ fontSize: '12px', color: '#777' }}>{post.timestamp}</div>
          </div>
        </button>
        {hasImage && <button style={moreOptionsButtonStyle}>···</button>}
      </div>

      <div style={bodyStyle}>{post.text}</div>
      
      {hasImage && (
        <div style={postImageContainerStyle}>
          <img src={post.imageUrl} alt="投稿画像" style={postImageStyle} />
        </div>
      )}

      <div style={actionsStyle}>
        <button onClick={() => onLike(post.id)} style={{...actionButtonStyle, color: post.liked ? '#E1306C' : '#555'}}>
          ❤️ {post.likes}
        </button>
        <button onClick={() => setShowComments(!showComments)} style={actionButtonStyle}>
          💬 {post.comments.length}
        </button>
        {hasImage && <button style={actionButtonStyle}>↗️</button>}
      </div>

      {showComments && (
        <div style={commentSectionStyle}>
          {post.comments.map(c => (
            <div key={c.id} style={commentItemStyle}><strong>{c.author}</strong> {c.text}</div>
          ))}
          <div style={commentInputContainerStyle}>
            <input type="text" value={commentInput} onChange={e => setCommentInput(e.target.value)} placeholder="コメントを追加..." style={commentInputFieldStyle} />
            <button onClick={handleAddComment} style={commentPostButtonStyle}>投稿</button>
          </div>
        </div>
      )}
    </article>
  );
}

// --- メインのタイムラインページコンポーネント ---
export default function TimelinePage({ posts, setPosts }) {
  const navigate = useNavigate();

  const toggleLike = (postId) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p));
  };
  const addComment = (postId, text) => {
    if (!text || text.trim() === '') return;
    const newComment = { id: Date.now(), author: '自分', text };
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
  };

  return (
    <div style={pageContainerStyle}>
      <header style={{ background: 'white', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', fontWeight: 'bold', fontSize: '20px' }}>
          家族タイムライン
        </div>
      </header>

      <main style={mainContentStyle}>
        <div style={simpleMembersContainerStyle}>
          {members.map(m => (
            <button key={m.key} onClick={() => { if (m.key !== 'all') navigate(`/account/${m.key}`); }} style={simpleMemberButtonStyle}>
              <span style={{ fontSize: '24px' }}>{m.emoji}</span>
            </button>
          ))}
        </div>
        
        {posts.map(post => (
          <Post key={post.id} post={post} onNavigate={navigate} onLike={toggleLike} onComment={addComment} />
        ))}
      </main>
    </div>
  );
}

// --- スタイル定義 ---
const pageContainerStyle = { background: '#f0f2f5', minHeight: '100vh', paddingBottom: '80px' };
const mainContentStyle = { maxWidth: '720px', margin: '0 auto', padding: '12px' };
const simpleMembersContainerStyle = { display: 'flex', gap: '8px', marginBottom: '12px', overflowX: 'auto', padding: '4px', scrollbarWidth: 'none' };
simpleMembersContainerStyle['&::-webkit-scrollbar'] = { display: 'none' };
const simpleMemberButtonStyle = { flexShrink: 0, width: '48px', height: '48px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'white', border: '1.5px solid #eee', cursor: 'pointer' };
const simpleCardStyle = { background: 'white', borderRadius: '8px', padding: '12px', marginBottom: '12px', boxShadow: '0 1px 2px rgba(0,0,0,0.06)' };
const simpleHeaderStyle = { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' };
const simpleAvatarStyle = { width: '40px', height: '40px', borderRadius: '50%', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' };
const simpleBodyStyle = { whiteSpace: 'pre-wrap', fontSize: '15px' };
const simpleActionsStyle = { display: 'flex', gap: '12px', marginTop: '12px' };
const simpleActionButtonStyle = { background: 'none', border: 'none', cursor: 'pointer', color: '#555', display: 'flex', alignItems: 'center', gap: '4px' };
const stylishCardStyle = { background: 'white', borderRadius: '12px', marginBottom: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.08)', overflow: 'hidden' };
const stylishHeaderStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px 8px' };
const stylishAvatarStyle = { width: '44px', height: '44px', borderRadius: '50%', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', border: '1px solid #eee' };
const stylishBodyStyle = { padding: '0 16px 12px', whiteSpace: 'pre-wrap', fontSize: '15px', color: '#333', lineHeight: '1.6' };
const stylishActionsStyle = { display: 'flex', justifyContent: 'space-around', padding: '4px 16px 8px', borderTop: '1px solid #f0f0f0' };
const stylishActionButtonStyle = { background: 'none', border: 'none', cursor: 'pointer', color: '#555', fontSize: '16px', padding: '8px', display: 'flex', alignItems: 'center', gap: '6px' };
const postAuthorButtonStyle = { display: 'flex', alignItems: 'center', gap: '10px', background: 'none', border: 'none', cursor: 'pointer', padding: 0, textAlign: 'left' };
const moreOptionsButtonStyle = { background: 'none', border: 'none', fontSize: '20px', color: '#999', cursor: 'pointer', padding: '4px' };
const postImageContainerStyle = { width: '100%', maxHeight: '400px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f0f0f0' };
const postImageStyle = { width: '100%', height: 'auto', display: 'block' };
const commentSectionStyle = { padding: '12px 16px', borderTop: '1px solid #f0f0f0', background: '#fcfcfc' };
const commentItemStyle = { background: '#f0f2f5', borderRadius: '8px', padding: '8px 10px', marginBottom: '6px', fontSize: '14px' };
const commentInputContainerStyle = { display: 'flex', gap: '8px', marginTop: '12px' };
const commentInputFieldStyle = { flex: 1, border: '1px solid #ddd', borderRadius: '20px', padding: '10px 14px', fontSize: '14px' };
const commentPostButtonStyle = { background: '#FF8A00', color: 'white', border: 'none', borderRadius: '20px', padding: '10px 16px', cursor: 'pointer', fontWeight: 'bold' };