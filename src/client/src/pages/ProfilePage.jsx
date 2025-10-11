import { useNavigate, useParams } from 'react-router-dom';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { userId } = useParams();

  // ダミーのユーザーデータ（本来は API から取得）
  const userMap = {
    papa: { name: '田中太郎', role: 'お父さん', posts: 248, photos: 156, joined: '2年' },
    mama: { name: '田中花子', role: 'お母さん', posts: 120, photos: 80, joined: '1年' },
    taro: { name: 'たろう', role: '子ども', posts: 34, photos: 12, joined: '1年未満' },
    hanako: { name: 'はなこ', role: '子ども', posts: 18, photos: 5, joined: '半年' }
  };

  const user = userId ? (userMap[userId] || { name: userId, role: '', posts: 0, photos: 0, joined: '' }) : { name: 'ママ', role: 'お母さん', posts: 24, photos: 10, joined: '2024年1月' };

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

  return (
    <div>
      <header style={header}>
        <button onClick={() => navigate(-1)} style={{ position: 'absolute', left: 12, top: 12, background: 'none', border: 'none', color: 'white', fontSize: 20 }}>←</button>
        <button style={{ position: 'absolute', right: 12, top: 12, background: 'none', border: 'none', color: 'white', fontSize: 20 }}>⚙️</button>

        <div style={avatarWrapper}>
          <div style={{ fontSize: 36 }}>👩‍🦰</div>
        </div>

        <div style={nameStyle}>ママ</div>
        <div style={subStyle}>お母さん</div>

        <div style={stats}>
          <div>投稿数: <strong>24</strong></div>
          <div>参加日: <strong>2024年1月</strong></div>
        </div>
      </header>

      <main style={body}>
        {/* コンテンツエリアは後で埋める（投稿リストや設定など） */}
        <div style={{ height: 360, background: 'transparent' }} />
      </main>
    </div>
  );
}
