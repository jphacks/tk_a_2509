// client/src/App.jsx

import { BrowserRouter, Routes, Route, Outlet, Link } from 'react-router-dom';
// ログイン画面のコンポーネントをインポート
<<<<<<< HEAD
import LoginPage from './pages/LoginPage';
import TestSupabaseConnection from './pages/TestSupabaseConnection';
import CreateFamilyPage from './pages/CreateFamilyPage';
=======
import LoginPage from './pages/auth/LoginPage';
import CreateFamilyPage from './pages/family/CreateFamilyPage';
import JoinFamilyPage from './pages/family/JoinFamilyPage';
import TimelinePage from './pages/TimelinePage';
import ProfilePage from './pages/ProfilePage';
import GameCreatePage from './pages/game/GameCreatePage';
import GameRoulettePage from './pages/game/Roulette';
import AccountPage from './pages/AccountPage';

// MainLayout provides a common footer/navigation for authenticated pages
function MainLayout() {
  const footerStyle = { position: 'fixed', bottom: 0, left: 0, right: 0, background: 'white', borderTop: '1px solid #eee' };
  return (
    <div>
      <Outlet />
      <nav style={footerStyle}>
        <div style={{ maxWidth: 720, margin: '0 auto', display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '8px 0' }}>
          <Link to="/timeline" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div style={{ textAlign: 'center' }}>
            <div>🏠</div>
            <div style={{ fontSize: 12 }}>ホーム</div>
          </div>
          </Link>
          <Link to="/game" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ textAlign: 'center' }}>
              <div>🎮</div>
              <div style={{ fontSize: 12 }}>ゲーム</div>
            </div>
          </Link>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -24 }}>
            <div style={{ color: 'white', fontSize: 28 }}>＋</div>
          </div>
          <Link to="/profile" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ textAlign: 'center' }}>
              <div>👤</div>
              <div style={{ fontSize: 12 }}>プロフィール</div>
            </div>
          </Link>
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
>>>>>>> b3d0c9b (ページ遷移まで)

function App() {
  return (
    // ブラウザの履歴と連携し、ルーティングを有効にする土台
    <BrowserRouter>
      {/* ルート（経路）のリスト */}
      <Routes>
        {/* 認証前ルート */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />
<<<<<<< HEAD
        <Route path="/test" element={<TestSupabaseConnection />} /> 
  <Route path="/create-family" element={<CreateFamilyPage />} />
=======
>>>>>>> b3d0c9b (ページ遷移まで)

        {/* フォロー/家族作成系 */}
        <Route path="/create-family" element={<CreateFamilyPage />} />
        <Route path="/join-family" element={<JoinFamilyPage />} />

        {/* 認証後ルート: MainLayout の Outlet に子ルートを描画 */}
        <Route element={<MainLayout />}>
          <Route path="/timeline" element={<TimelinePage />} />
          <Route path="/game" element={<GameCreatePage />} />
          <Route path="/game/roulette" element={<GameRoulettePage />} />
          {/* 他ユーザーのアカウント閲覧ページ */}
          <Route path="/account/:userId" element={<AccountPage />} />
          {/* プロフィール（自分の設定画面）は /profile をそのまま使う */}
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/game/roulette" element={<GameRoulettePage />} />
        </Route>

        {/* 404 Not Found ページをここに設定することもできます */}
        {/* <Route path="*" element={<div>404 Not Found</div>} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;