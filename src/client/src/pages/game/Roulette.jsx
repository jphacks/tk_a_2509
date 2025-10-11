// client/src/pages/GameRoulettePage.jsx (修正版)

import React from 'react';
import useDiceRoll from '../../hooks/useDiceRoll';

// ★ 1. パステルカラーパレットの定義
// index 0 は数字 1 に対応 (1-based index)
const PASTEL_COLORS = [
  '#A0D2EB', // 1: ライトブルー
  '#E5EAF5', // 2: ラベンダー
  '#FFC7F3', // 3: ピンク
  '#ffd9bbff', // 4: コーラル
  '#d2ecbeff', // 5: グリーン
  '#FFE94A', // 6: イエロー
];

// 色を取得するヘルパー関数
const getColor = (number) => {
    // 1-based index (1, 2, ...) を 0-based index (0, 1, ...) に変換してアクセス
    const index = (number - 1) % PASTEL_COLORS.length; 
    return PASTEL_COLORS[index];
};


function GameRoulettePage() {
    const { result, isRolling, startRoll, currentDisplay } = useDiceRoll();
    
    // 表示色と枠線を決定するための値 (回転中は currentDisplay、停止後は finalResult)
    const displayValue = isRolling ? currentDisplay : (result || 1); // 停止時は result、初期値は1
    const displayColor = getColor(displayValue);


    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        <h1>ルーレット</h1>
        
        {/* ★★★ ルーレット表示領域を簡略化と色付け ★★★ */}
        <div style={{ 
          fontSize: '100px',
          fontWeight: 'bold',
          // ① 回転中はランダムな色、停止後は固定の色
          background: displayColor, 
          color: '#333', // 文字色は黒
          
          border:`5px solid ${displayColor}`, // 回転中は枠を濃いピンク、停止後は出た目の色に合わせる
          borderRadius: '12px',
          padding: '20px',
          margin: '30px auto',
          width: '150px',
          height: '150px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: isRolling ? 'background 0.05s' : 'background 0.5s ease-out', // 色の切り替えを滑らかにする
        }}>
          {/* ② 現在の表示数字 (回転中はランダムに切り替わる値、停止後は最終結果) */}
          {displayValue}
        </div>
        
        {isRolling && <p style={{ color: displayColor }}>回転中...</p>}
        
        {/* 停止後の最終結果表示 */}
        {result && <h2 style={{ color: '' }}>出た目: {result}</h2>}

        <button 
          onClick={startRoll} 
          disabled={isRolling}
          style={{ padding: '15px', fontSize: '20px', marginTop: '30px' ,border: 'white'}}
        >
          {isRolling ? '決定中...' : 'ルーレットを回す'}
        </button>
      </div>
    );
}

export default GameRoulettePage;