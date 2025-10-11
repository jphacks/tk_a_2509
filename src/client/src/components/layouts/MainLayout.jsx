// client/src/components/layouts/MainLayout.jsx

import React from 'react';
import { Outlet } from 'react-router-dom';
import FooterNav from './FooterNav'; // フッターナビゲーションをインポート

function MainLayout() {
  // フッターの高さ（約70px）を考慮したメインコンテンツのスタイル
  const layoutStyle = {
    // フッターがfixedなので、フッターの高さ分下部にパディングを確保
    paddingBottom: '70px', 
    minHeight: '100vh', // 画面いっぱいの高さを確保
    backgroundColor: 'var(--color-surface)', // 背景色 (薄いグレー)
  };

  const mainContentStyle = {
    maxWidth: '720px', // 最大幅を制限
    margin: '0 auto',  // 中央揃え
  };

  return (
    <div style={layoutStyle}>
      {/* 画面固有のコンテンツが表示されるメイン領域 */}
      <main style={mainContentStyle}>
        {/* ★ここに子ルート（TimelinePageなど）のコンポーネントが挿入される */}
        <Outlet /> 
      </main>
      
      {/* ★ すべての画面で共通して表示されるフッター */}
      <FooterNav /> 
    </div>
  );
}

export default MainLayout;