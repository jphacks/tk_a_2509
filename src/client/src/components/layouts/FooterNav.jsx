// client/src/components/layouts/FooterNav.jsx (レスポンシブ対応版)

import React from 'react';
import { useNavigate } from 'react-router-dom';

// ★ 1. 作成したCSSファイルをインポート
import './FooterNav.css';

const navItems = [
  { icon: '🏠', label: 'ホーム', path: '/timeline' },
  { icon: '🎮', label: 'ゲーム', path: '/game' },
  { icon: '👤', label: 'プロフィール', path: '/profile' },
  { icon: '🎡', label: 'ルーレット', path: '/game/roulette' },
];

function FooterNav() {
  const navigate = useNavigate();

  // ★ 2. JavaScriptのスタイルオブジェクトを削除

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    // ★ 3. style={...} を className="..." に変更
    <nav className="footer-nav">
      <div className="footer-nav-container">
        
        {navItems.slice(0, 2).map(item => (
          <div
            key={item.path}
            className="nav-item"
            onClick={() => handleNavigate(item.path)}
          >
            <div className="nav-item-icon">{item.icon}</div>
            <div className="nav-item-label">{item.label}</div>
          </div>
        ))}
        
        <div
          className="add-button"
          onClick={() => handleNavigate('/post/create')}
        >
          ＋
        </div>

        {navItems.slice(2).map(item => (
          <div
            key={item.path}
            className="nav-item"
            onClick={() => handleNavigate(item.path)}
          >
            <div className="nav-item-icon">{item.icon}</div>
            <div className="nav-item-label">{item.label}</div>
          </div>
        ))}
      </div>
    </nav>
  );
}

export default FooterNav;