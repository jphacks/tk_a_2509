// client/src/App.jsx

import { BrowserRouter, Routes, Route } from 'react-router-dom';
// ログイン画面のコンポーネントをインポート
import LoginPage from './pages/LoginPage';
import CreateFamilyPage from './pages/CreateFamilyPage';
import TestSupabaseConnection from './pages/TestSupabaseConnection';

function App() {
  return (
    // ブラウザの履歴と連携し、ルーティングを有効にする土台
    <BrowserRouter>
      {/* ルート（経路）のリスト */}
      <Routes>
        
        {/* /login と / (ルートパス) の両方で LoginPage を表示 */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<LoginPage />} />
        <Route path="/create-family" element={<CreateFamilyPage />} />
        <Route path="/test" element={<TestSupabaseConnection />} /> 

        {/* 今後、TimelinePageなどの認証後ルートをここに追加していきます */}
        
        {/* 404 Not Found ページをここに設定することもできます */}
        {/* <Route path="*" element={<div>404 Not Found</div>} /> */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;