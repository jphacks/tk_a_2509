import { BrowserRouter, Routes, Route, Outlet, Link, useNavigate } from 'react-router-dom';
import './components/layouts/FooterInline.css';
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
      <nav className="footer-inline">
        <div className="footer-inline-container">
          <div className="nav-slot slot1">
            <button className="nav-item" onClick={goHome} aria-label="ホームへ移動">
              <div className="nav-item-icon">🏠</div>
              <div className="nav-item-label">ホーム</div>
            </button>
          </div>

          <div className="nav-slot slot2">
            <Link to="/game" className="nav-link" aria-label="ゲームへ">
              <div className="nav-item">
                <div className="nav-item-icon">🎮</div>
                <div className="nav-item-label">ゲーム</div>
              </div>
            </Link>
          </div>

          <div className="nav-slot slot3">
            <button className="add-button" onClick={goCreatePost} aria-label="投稿を作成">＋</button>
          </div>

          <div className="nav-slot slot4">
            <button
              className="nav-item"
              onClick={() => {
                if (userId) navigate(`/profile/${userId}`);
                else navigate('/profile');
              }}
              aria-label="プロフィールへ"
            >
              <div className="nav-item-icon">👤</div>
              <div className="nav-item-label">プロフィール</div>
            </button>
          </div>

          <div className="nav-slot slot5">
            <Link to="/game/roulette" className="nav-link" aria-label="ルーレットへ">
              <div className="nav-item">
                <div className="nav-item-icon">🎲</div>
                <div className="nav-item-label">サイコロ</div>
              </div>
            </Link>
          </div>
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