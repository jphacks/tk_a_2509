import { BrowserRouter, Routes, Route, Outlet, Link, useNavigate } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import CreateFamilyPage from './pages/family/CreateFamilyPage';
import JoinFamilyPage from './pages/family/JoinFamilyPage';
import TimelinePage from './pages/TimelinePage';
import ProfilePage from './pages/ProfilePage';
import GameCreatePage from './pages/game/GameCreatePage';
import GameRoulettePage from './pages/game/Roulette';
import AccountPage from './pages/AccountPage';
import PostCreatePage from './pages/PostCreatePage';
import { useFamily } from './contexts/FamilyContext';

function MainLayout() {
  const footerStyle = { position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #eee' };
  const { familyId, userId } = useFamily();
  const navigate = useNavigate();

  const goHome = () => {
    if (familyId) navigate(`/timeline/${familyId}`);
    else navigate('/timeline');
  };

  const goCreatePost = () => {
    navigate('/post/new');
  };

  return (
    <div>
      <Outlet />
      <nav style={footerStyle}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '8px 0' }}>
          <div onClick={goHome} style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
            <div style={{ textAlign: 'center' }}>
              <div>🏠</div>
              <div style={{ fontSize: 12 }}>ホーム</div>
            </div>
          </div>
          <Link to="/game" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ textAlign: 'center' }}>
              <div>🎮</div>
              <div style={{ fontSize: 12 }}>ゲーム</div>
            </div>
          </Link>
          <div onClick={goCreatePost} style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
            <div style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--color-primary, #007bff)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -24, boxShadow: '0 4px 10px rgba(0, 123, 255, 0.4)' }}>
              <div style={{ color: 'white', fontSize: 28 }}>＋</div>
            </div>
          </div>
          <div
            onClick={() => {
              if (userId) navigate(`/profile/${userId}`);
              else navigate('/profile');
            }}
            style={{ textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}
          >
            <div style={{ textAlign: 'center' }}>
              <div>👤</div>
              <div style={{ fontSize: 12 }}>プロフィール</div>
            </div>
          </div>
          <Link to="/game/roulette" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ textAlign: 'center' }}>
              <div>🎡</div>
              <div style={{ fontSize: 12 }}>ルーレット</div>
            </div>
          </Link>
        </div>
      </nav>
    </div>
  );
}


function App() {
  return (
    // ブラウザの履歴と連携し、ルーティングを有効にする土台
    <BrowserRouter>
      {/* ルート（経路）のリスト */}
      <Routes>
        {/* 認証前ルート */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />

        {/* フォロー/家族作成系 */}
        <Route path="/create-family" element={<CreateFamilyPage />} />
        <Route path="/join-family" element={<JoinFamilyPage />} />

        {/* 認証後ルート: MainLayout の Outlet に子ルートを描画 */}
        <Route element={<MainLayout />}>
          {/* タイムラインのパスを family_id パラメーターを受け取る形に修正 */}
          <Route path="/timeline/:family_id" element={<TimelinePage />} />
          {/* allow /timeline to render TimelinePage which will fallback to persisted familyId in context */}
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/post/new" element={<PostCreatePage />} />
          <Route path="/game" element={<GameCreatePage />} />
          <Route path="/game/roulette" element={<GameRoulettePage />} />
          {/* 他ユーザーのアカウント閲覧ページ */}
          <Route path="/account/:userId" element={<AccountPage />} />
          {/* プロフィール（自分の設定画面）は /profile と /profile/:userId の両方を受け付ける */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
          <Route path="/timeline/" element={<ProfilePage />} />
        </Route>

        {/* 404 Not Found ページをここに設定することもできます */}
        {/* <Route path="*" element={<div>404 Not Found</div>} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;