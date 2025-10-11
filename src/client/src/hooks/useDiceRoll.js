// client/src/hooks/useDiceRoll.js (バックエンド不使用版)

import { useState } from 'react';

// ★ APIのインポートを削除

const ANIMATION_DURATION = 5000; // アニメーション時間 (5秒)
const MAX_VALUE = 6; // サイコロの最大値

const useDiceRoll = () => {
  const [result, setResult] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [spinCount, setSpinCount] = useState(0); 

  const startRoll = () => { // ★ async を削除
    if (isRolling) return;

    setIsRolling(true);
    setResult(null);
    setSpinCount(c => c + 1); // 新しい回転セッションを開始

    // ★ 1. クライアント側で最終結果を決定
    const finalResult = Math.floor(Math.random() * MAX_VALUE) + 1;
    
    // 2. アニメーション継続中（5秒後）に実行される処理
    setTimeout(() => {
      // 5秒後に回転を停止
      setIsRolling(false); 

      // 停止後、すぐに結果を表示
      setResult(finalResult); 
      
      // ★ バックエンドへの通信は一切行いません

    }, ANIMATION_DURATION);
  };

  // spinCount と ANIMATION_DURATION を Spinner に渡す
  return { result, isRolling, startRoll, spinCount, ANIMATION_DURATION }; 
};

export default useDiceRoll;;