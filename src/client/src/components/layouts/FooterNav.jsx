// client/src/components/layouts/FooterNav.jsx (修正版)

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useFamily } from '../../contexts/FamilyContext';

const navItems = [
  { icon: '🏠', label: 'ホーム', path: '/timeline' },
  { icon: '🎮', label: 'ゲーム', path: '/game/list' },
  { icon: '👤', label: 'プロフィール', path: '/profile' },
  { icon: '🎡', label: 'ルーレット', path: '/game/roulette' },
];

function FooterNav() {
  const navigate = useNavigate();
  const { familyId } = useFamily();

  // ★ CSS変数を参照するようにスタイルを修正
  const navStyle = {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'var(--color-bg)', // ★ --color-bg (白) を使用
    borderTop: '1px solid var(--color-surface)', // ★ --color-surface (薄いグレー) を使用
    zIndex: 1000,
  };

  const containerStyle = {
    maxWidth: '720px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: '8px 0',
  };

  const navItemBaseStyle = {
    textAlign: 'center',
    padding: '4px 0',
    cursor: 'pointer',
    color: 'var(--color-muted)', // ★ --color-muted (グレー) を使用
    transition: 'color 0.2s',
  };

  // 中央の「＋」ボタンのスタイル
  const addButtonCircleStyle = {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    background: 'var(--color-primary)', // ★ --color-primary (オレンジ) を使用
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '-24px',
    boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
    cursor: 'pointer',
  };
  
  // ナビゲーションアイテムのクリックハンドラ
  const handleNavigate = (path) => {
    // if path is /timeline use familyId if available
    if (path === '/timeline') {
      if (familyId) navigate(`/timeline/${familyId}`);
      else navigate('/timeline');
      return;
    }
    navigate(path);
  };

  return (
    <nav style={navStyle}>
      <div style={containerStyle}>
        
        {/* ナビゲーションアイテムのレンダリング */}
        {navItems.slice(0, 2).map(item => (
          <div 
            key={item.path} 
            style={navItemBaseStyle} 
            onClick={() => handleNavigate(item.path)}
          >
            <div>{item.icon}</div>
            <div style={{ fontSize: '0.75rem' }}>{item.label}</div> {/* 12pxをremに */}
          </div>
        ))}
        
        {/* 中央の「＋」ボタン */}
        <div 
          style={addButtonCircleStyle} 
          onClick={() => handleNavigate('/post/create')}
        >
          <div style={{ color: 'var(--color-bg)', fontSize: '28px' }}>＋</div>
        </div>

        {/* ナビゲーションアイテムのレンダリング */}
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