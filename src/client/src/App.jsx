// client/src/App.jsx

import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { useState } from 'react';

// Page components
import LoginPage from './pages/auth/LoginPage';
import CreateFamilyPage from './pages/family/CreateFamilyPage';
import JoinFamilyPage from './pages/family/JoinFamilyPage';
import TimelinePage from './pages/TimelinePage';
import ProfilePage from './pages/ProfilePage';
import AccountPage from './pages/AccountPage';
import GameCreatePage from './pages/game/GameCreatePage';
import GameRoulettePage from './pages/game/Roulette';
// ★★★ この行のパスから "/post" を削除しました ★★★
import PostCreatePage from './pages/PostCreatePage'; 

// Layout components
import FooterNav from './components/layouts/FooterNav';

// アプリ全体の「唯一の信頼できる情報源」となる投稿データ
const initialPosts = [
  { id: 1, text: '息子と公園でキャッチボール！', likes: 8, liked: false, comments: [], timestamp: '2時間前', author: { name: 'パパ', avatar: '👨‍🦰' } },
  { id: 2, text: '家族でカレーを作りました🍛', likes: 12, liked: false, comments: [{ id: 1, author: 'ママ', text: '美味しかったね！' }], timestamp: '1日前', author: { name: 'パパ', avatar: '👨‍🦰' } },
  { id: 3, text: '新しいお花を植えました！春が待ち遠しいです🌸', likes: 15, liked: false, comments: [{ id: 2, author: 'パパ', text: 'きれいだね！' }], timestamp: '3日前', author: { name: 'ママ', avatar: '👩‍🦰' } }
];

// メインページの共通レイアウト
function MainLayout() {
  return (
    <div>
      <Outlet />
      <FooterNav />
    </div>
  );
}

function App() {
  const [posts, setPosts] = useState(initialPosts);

  return (
    <BrowserRouter>
      <Routes>
        {/* フッターなしのページ */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />
        <Route path="/create-family" element={<CreateFamilyPage />} />
        <Route path="/join-family" element={<JoinFamilyPage />} />
        <Route path="/post/create" element={<PostCreatePage setPosts={setPosts} />} />

        {/* フッターありのページ */}
        <Route element={<MainLayout />}>
          <Route 
            path="/timeline" 
            element={<TimelinePage posts={posts} setPosts={setPosts} />} 
          />
          <Route 
            path="/profile" 
            element={<ProfilePage posts={posts} setPosts={setPosts} />} 
          />
          <Route 
            path="/account/:userId" 
            element={<AccountPage posts={posts} setPosts={setPosts} />} 
          />
          <Route path="/game" element={<GameCreatePage />} />
          <Route path="/game/roulette" element={<GameRoulettePage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;