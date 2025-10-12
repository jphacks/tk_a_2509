// client/src/pages/AccountPage.jsx

import { useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';

const familyData = {
  papa: { name: 'パパ', role: 'お父さん', avatarUrl: '👨‍🦰' },
  mama: { name: 'ママ', role: 'お母さん', avatarUrl: '👩‍🦰' },
  taro: { name: 'たろう', role: '子ども', avatarUrl: '👦' },
  hanako: { name: 'はなこ', role: '子ども', avatarUrl: '👧' }
};

// このページ専用の投稿コンポーネント
function Post({ post, onLike, onComment }) {
  const [showCommentInput, setShowCommentInput] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  const handlePostComment = () => {
    onComment(post.id, newCommentText);
    setNewCommentText('');
    setShowCommentInput(false);
  };
  
  const postContainerStyle = { display: 'flex', padding: '12px 16px', borderBottom: '1px solid #eee' };
  const avatarContainerStyle = { marginRight: '12px' };
  const postAvatarStyle = { width: '48px', height: '48px', borderRadius: '50%', background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px' };
  const contentContainerStyle = { flex: 1 };
  const postHeaderStyle = { display: 'flex', alignItems: 'center', gap: '8px' };
  const authorNameStyle = { fontWeight: 'bold' };
  const timestampStyle = { color: '#555' };
  const postBodyStyle = { marginTop: '4px', whiteSpace: 'pre-wrap' };
  const postActionsStyle = { display: 'flex', justifyContent: 'space-around', marginTop: '12px' };
  const actionButtonStyle = { background: 'none', border: 'none', cursor: 'pointer', color: '#555', fontSize: '16px', padding: '4px', display: 'flex', alignItems: 'center', gap: '6px' };
  const likedButtonStyle = { ...actionButtonStyle, color: '#E1306C', fontWeight: 'bold' };
  const commentInputContainerStyle = { display: 'flex', gap: '8px', marginTop: '10px' };
  const commentInputStyle = { flex: 1, border: '1px solid #ccc', borderRadius: '16px', padding: '8px 12px', fontSize: '14px' };
  const commentPostButtonStyle = { background: '#007aff', color: 'white', border: 'none', borderRadius: '16px', padding: '0 16px', cursor: 'pointer', fontWeight: 'bold' };
  
  return (
    <div style={postContainerStyle}>
      <div style={avatarContainerStyle}><div style={postAvatarStyle}>{post.author.avatar}</div></div>
      <div style={contentContainerStyle}>
        <div style={postHeaderStyle}><span style={authorNameStyle}>{post.author.name}</span><span style={timestampStyle}>· {post.timestamp}</span></div>
        <div style={postBodyStyle}>{post.text}</div>
        <div style={postActionsStyle}>
          <button onClick={() => onLike(post.id)} style={post.liked ? likedButtonStyle : actionButtonStyle}><span>❤️</span><span>{post.likes}</span></button>
          <button onClick={() => setShowCommentInput(!showCommentInput)} style={actionButtonStyle}><span>💬</span><span>{post.comments.length}</span></button>
        </div>
        {showCommentInput && (
          <div style={commentInputContainerStyle}>
            <input type="text" style={commentInputStyle} placeholder="コメントを追加..." value={newCommentText} onChange={(e) => setNewCommentText(e.target.value)} />
            <button style={commentPostButtonStyle} onClick={handlePostComment}>投稿</button>
          </div>
        )}
        {post.comments.length > 0 && (
          <div style={{ marginTop: '12px' }}>
            {post.comments.map(c => <div key={c.id} style={{fontSize: '14px'}}><strong style={{marginRight: '6px'}}>{c.author}</strong>{c.text}</div>)}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AccountPage({ posts, setPosts }) {
  const navigate = useNavigate();
  const { userId } = useParams();

  const currentUserProfile = familyData[userId] || { name: '不明なユーザー', role: '?', avatarUrl: '👤' };
  const filteredPosts = posts.filter(post => post.author.name === currentUserProfile.name);

  const handleLike = (postId) => {
    setPosts(posts.map(p => p.id === postId ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 } : p));
  };
  
  const handleComment = (postId, text) => {
    if (text.trim() === '') return;
    const newComment = { id: Date.now(), author: '自分', text };
    setPosts(posts.map(p => p.id === postId ? { ...p, comments: [...p.comments, newComment] } : p));
  };

  const pageStyle = { background: '#f0f2f5', minHeight: '100vh', paddingBottom: '80px' };
  const profileSectionStyle = { background: '#ff8a00', color: 'white', padding: '20px 16px 32px', position: 'relative', textAlign: 'center' };
  const iconButtonStyle = { position: 'absolute', top: '20px', background: 'none', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', padding: '8px' };
  const backButtonStyle = { ...iconButtonStyle, left: '8px' };
  const avatarStyle = { width: 100, height: 100, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '48px', margin: '16px auto 12px', boxShadow: '0 8px 25px rgba(0,0,0,0.2)', border: '4px solid white' };
  const nameStyle = { fontSize: 24, fontWeight: 700, color: 'white' };
  const roleStyle = { fontSize: 15, color: 'rgba(255,255,255,0.9)', marginTop: '4px' };
  const statItemStyle = { textAlign: 'center', marginTop: '16px' };
  const statValueStyle = { fontSize: 18, fontWeight: 700, color: 'white' };
  const statLabelStyle = { fontSize: 12, color: 'rgba(255,255,255,0.8)', marginTop: '2px' };
  const postFeedContainerStyle = { background: 'white', borderRadius: '8px', margin: '16px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' };
  const feedHeaderStyle = { padding: '16px 16px', fontSize: '18px', fontWeight: 'bold', borderBottom: '1px solid #eee', backgroundColor: 'white' };
  
  return (
    <div style={pageStyle}>
      <section style={profileSectionStyle}>
        <button onClick={() => navigate(-1)} style={backButtonStyle}>←</button>
        <div style={avatarStyle}>{currentUserProfile.avatarUrl}</div>
        <div style={nameStyle}>{currentUserProfile.name}</div>
        <div style={roleStyle}>{currentUserProfile.role}</div>
        <div style={statItemStyle}>
          <div style={statValueStyle}>{filteredPosts.length}</div>
          <div style={statLabelStyle}>投稿</div>
        </div>
      </section>
      <main>
        <section style={postFeedContainerStyle}>
          <div style={feedHeaderStyle}>投稿</div>
          {filteredPosts.length > 0 ? (
            filteredPosts.map((post) => (<Post key={post.id} post={post} onLike={handleLike} onComment={handleComment} />))
          ) : (
            <div style={{padding: '24px', textAlign: 'center', color: '#888'}}>まだ投稿がありません。</div>
          )}
        </section>
      </main>
    </div>
  );
}