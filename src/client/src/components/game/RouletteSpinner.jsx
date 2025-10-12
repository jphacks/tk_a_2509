// components/game/RouletteSpinner.jsx (修正版)
// components/game/RouletteSpinner.jsx (修正版)

import React from 'react';

function RouletteSpinner({ segments = ['1','2','3','4','5','6'], isRolling, finalResult }) {
  
  // ★ 1. 基本設定
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 4;
  const numSegments = segments.length;
  const segAngleRad = (2 * Math.PI) / numSegments;
  const segAngleDeg = 360 / numSegments; // 1セグメントの角度 (60度)

  // ----------------------------------------------------
  // ★ 2. 停止角度の計算ロジック
  // ----------------------------------------------------
  let targetRotation = 0;
  
  if (finalResult !== null) {
    // a) 結果をインデックス (0始まり) に変換: '1' -> 0, '2' -> 1, ...
    //   GameRoulettePageでは segments[result - 1] で result を使用しているため、ここでは result をそのままインデックスとして利用
    const resultIndex = (finalResult - 1) % numSegments; 
    
    // b) 目標角度 (結果のセグメントを上部中央に合わせる角度)
    //    デフォルトの描画順序から、最初のセグメントの中心が上部に来るように調整が必要です。
    const centerOffset = segAngleDeg / 2; // セグメントの中心に矢印を合わせるオフセット
    const rotationForIndex = resultIndex * segAngleDeg;

    // c) 停止時の総回転角度を計算 (最低5周 + 目標位置)
    const baseRotations = 5 * 360; // 5周 (1800度) 
    
    // d) 最終的な停止角度:
    //    - (rotationForIndex) で結果の目まで回転させる
    //    - (centerOffset) でセグメントの中心に合わせる
    //    - 回転方向は時計回り(マイナス)
    targetRotation = baseRotations - rotationForIndex - centerOffset;
  }
  
  // ----------------------------------------------------
  // ★ 3. スタイルの適用
  // ----------------------------------------------------
  const spinnerStyle = {
    transform: `rotate(${isRolling ? 2880 : targetRotation}deg)`, // isRolling時は高速回転、停止時は計算された角度
    // transition: isRolling ? 'transform 3s cubic-bezier(.2,.8,.2,1)' : 'transform 5s ease-out', // 回転中のカーブと停止時の緩やかなカーブを分ける
    transition: isRolling ? 'transform 8s linear' : 'transform 5s ease-out', // シンプルに線形/緩やかな停止
  };


  return (
    <div style={{ width: size, height: size, margin: '0 auto', position: 'relative' }}>
      <svg 
        width={size} 
        height={size} 
        viewBox={`0 0 ${size} ${size}`} 
        style={spinnerStyle} // ★ 計算されたスタイルを適用
      >
        {segments.map((seg, i) => {
          // ... (SVG path と色の計算部分は変更なし)
          const startAngle = i * segAngleRad - Math.PI / 2;
          const endAngle = startAngle + segAngleRad;
          const x1 = cx + radius * Math.cos(startAngle);
          const y1 = cy + radius * Math.sin(startAngle);
          const x2 = cx + radius * Math.cos(endAngle);
          const y2 = cy + radius * Math.sin(endAngle);
          const largeArc = segAngleRad > Math.PI ? 1 : 0;
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
          const color = ['#ffd3b6','#ffaaa5','#fd79a8','#a29bfe','#81ecec','#74b9ff'][i % 6];
          
          return (
            <path key={i} d={path} fill={color} stroke="#fff" strokeWidth={1} />
            // ★ セグメントにテキストを配置するロジックは省略しています
          );
        })}
      </svg>
      {/* 矢印 */}
      <div style={{ position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)', fontSize: 20 }}>▼</div>
    </div>
  );
}

export default RouletteSpinner;