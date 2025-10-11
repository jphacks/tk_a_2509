import { useParams, useNavigate } from 'react-router-dom';
import TimelinePage from './TimelinePage';

export default function AccountPage() {
  const { userId } = useParams();
  const navigate = useNavigate();

  // Mock data for other users (in real app this would come from API)
  const userMap = {
    papa: { name: '田中太郎', role: 'お父さん', posts: 248, photos: 156, joined: '2年' },
    mama: { name: '田中花子', role: 'お母さん', posts: 120, photos: 80, joined: '1年' },
    taro: { name: 'たろう', role: '子ども', posts: 34, photos: 12, joined: '1年未満' },
    hanako: { name: 'はなこ', role: '子ども', posts: 18, photos: 5, joined: '半年' }
  };

  const user = userMap[userId] || { name: userId, role: '', posts: 0, photos: 0, joined: '' };

  const getEmoji = (id, name) => {
    if (id === 'papa') return '👨';
    if (id === 'mama') return '👩';
    if (id === 'taro') return '👦';
    if (id === 'hanako') return '👧';
    // fallback from name
    if ((name || '').includes('太郎') || (name || '').includes('父')) return '👨';
    return '👤';
  };

  return (
    <div>
      <header style={{ background: 'white', padding: '12px 16px', borderBottom: '1px solid #eee' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 18 }}>←</button>
        <div style={{ textAlign: 'center', fontWeight: 700 }}>{user.name}</div>
      </header>

      <main style={{ padding: 12 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div style={{ width: 80, height: 80, borderRadius: 40, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <span style={{ fontSize: 36 }}>{getEmoji(userId, user.name)}</span>
          </div>
          <div>
            <div style={{ fontSize: 20, fontWeight: 700 }}>{user.name}</div>
            <div style={{ color: '#666' }}>{user.role}</div>
            <div style={{ marginTop: 8, display: 'flex', gap: 12 }}>
              <div>投稿: <strong>{user.posts}</strong></div>
              <div>写真: <strong>{user.photos}</strong></div>
              <div>参加歴: <strong>{user.joined}</strong></div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <h3>投稿</h3>
          {/* 再利用のために TimelinePage の投稿だけをフィルタして表示する実装は後で追加可能 */}
          <div style={{ color: '#666' }}>投稿一覧（ダミー）</div>
        </div>
      </main>
    </div>
  );
}
