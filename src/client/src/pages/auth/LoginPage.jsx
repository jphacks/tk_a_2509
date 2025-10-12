// client/src/components/layouts/FooterNav.jsx (最終修正版)

import React from 'react';
import { useNavigate } from 'react-router-dom';

const navItems = [
  { icon: '🏠', label: 'ホーム', path: '/timeline' },
  { icon: '🎮', label: 'ゲーム', path: '/game/list' },
  { icon: '👤', label: 'プロフィール', path: '/profile' },
  { icon: '🎡', label: 'ルーレット', path: '/game/roulette' },
];

function FooterNav() {
  const navigate = useNavigate();

  const navStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'var(--color-bg)',
    borderTop: '1px solid var(--color-surface)',
    zIndex: 1000,
  };

  const containerStyle = {
    maxWidth: '720px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-evenly', // ★ 変更
    alignItems: 'center',
    padding: '8px 0',
  };

  const navItemBaseStyle = {
    // flex: '1' を削除
    textAlign: 'center',
    padding: '4px 0',
    cursor: 'pointer',
    color: 'var(--color-muted)',
    transition: 'color 0.2s',
  };

  const addButtonCircleStyle = {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'var(--color-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '-24px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
    cursor: 'pointer',
    flexShrink: 0,
  };

  const handleNavigate = (path) => {
    navigate(path);
  };

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        {navItems.slice(0, 2).map(item => (
          <div
            key={item.path}
            style={navItemBaseStyle}
            onClick={() => handleNavigate(item.path)}
          >
            <div>{item.icon}</div>
            <div style={{ fontSize: '0.75rem' }}>{item.label}</div>
          </div>
        ))}
        
        <div
          style={addButtonCircleStyle}
          onClick={() => handleNavigate('/post/create')}
        >
          <div style={{ color: 'var(--color-bg)', fontSize: '28px' }}>＋</div>
        </div>

        {navItems.slice(2).map(item => (
          <div
            key={item.path}
            style={navItemBaseStyle}
            onClick={() => handleNavigate(item.path)}
          >
            <div>{item.icon}</div>
            <div style={{ fontSize: '0.75rem' }}>{item.label}</div>
          </div>
        ))}
      </div>
    </nav>
  );
}

export default FooterNav;