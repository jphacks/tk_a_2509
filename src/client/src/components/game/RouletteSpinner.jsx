// client/src/components/features/game/RouletteSpinner.jsx

import React, { useMemo } from 'react';

// isRolling に加え、spinCount と ANIMATION_DURATION を受け取る
function RouletteSpinner({ segments = ['1','2','3','4','5','6'], isRolling, finalResult, spinCount, ANIMATION_DURATION }) {
    
    // ----------------------------------------------------
    // 1. SVG描画のための基本変数
    // ----------------------------------------------------
    const size = 220;
    const cx = size / 2; // 中心X座標
    const cy = size / 2; // 中心Y座標
    const radius = size / 2 - 4; // 半径
    const numSegments = segments.length;
    const segAngle = (2 * Math.PI) / numSegments; // 1セグメントの角度 (ラジアン)
    const segAngleDeg = 360 / numSegments; // 1セグメントの角度 (度数法)
    
    // ★ ベースとなる回転角度を定義 (アニメーションの起点)
    const BASE_ROTATIONS_DEG = -(360 * 5); // 5周分、常に時計回りを初期値とする (-1800度)

    // ----------------------------------------------------
    // 2. 回転角度の計算ロジック
    // ----------------------------------------------------
    const calculatedRotation = useMemo(() => {
        // finalResultが確定していない場合は、ベース回転角度を返す
        if (finalResult === null) {
            return BASE_ROTATIONS_DEG;
        }

        const resultIndex = (finalResult - 1) % numSegments;  
        const centerOffset = segAngleDeg / 2;  
        const rotationForIndex = resultIndex * segAngleDeg;

        // 最低回転数を確保 (5周 + spinCountによるランダムな回転量)
        const baseRotations = (5 + (spinCount % 3)) * 360;  // 5〜7周分の基本回転
        
        // 最終的な停止角度: (総回転数) + (結果への調整)
        // マイナスで時計回り
        return -(baseRotations + rotationForIndex + centerOffset);
        
    }, [finalResult, numSegments, segAngleDeg, spinCount]); 
    
    // ----------------------------------------------------
    // 3. スタイルの適用
    // ----------------------------------------------------
    
    let currentRotation = 0;
    let currentDuration = '0s';
    let currentTiming = 'ease-out';

    if (isRolling) {
        // 回転中: 停止角度よりも10周分多く回す
        currentRotation = calculatedRotation + (360 * 10); 
        currentDuration = `${ANIMATION_DURATION / 1000}s`; // 5秒
        currentTiming = 'linear'; 
    } else if (finalResult !== null) {
        // 停止時: 計算された正確な停止角度に移動 (急減速)
        currentRotation = calculatedRotation; 
        currentDuration = '0.7s'; 
        currentTiming = 'cubic-bezier(0.1, 0.9, 0.2, 1)'; 
    } else {
        // 初期状態
        currentRotation = BASE_ROTATIONS_DEG; 
        currentDuration = '0s';
    }

    const spinnerStyle = {
        transform: `rotate(${currentRotation}deg)`, 
        transition: `transform ${currentDuration} ${currentTiming}`, 
    };
    
    const segmentColors = ['#ffd3b6','#ffaaa5','#fd79a8','#a29bfe','#81ecec','#74b9ff'];

    return (
        <div style={{ width: size, height: size, margin: '0 auto', position: 'relative' }}>
            <svg 
                width={size} 
                height={size} 
                viewBox={`0 0 ${size} ${size}`} 
                style={spinnerStyle} 
            >
                {/* ------------------------------------ */}
                {/* 4. セグメントのパス描画ロジック */}
                {/* ------------------------------------ */}
                {segments.map((seg, i) => {
                    const startAngle = i * segAngle - Math.PI / 2; // -90度(上)から開始
                    const endAngle = startAngle + segAngle;
                    
                    // パス座標の計算
                    const x1 = cx + radius * Math.cos(startAngle);
                    const y1 = cy + radius * Math.sin(startAngle);
                    const x2 = cx + radius * Math.cos(endAngle);
                    const y2 = cy + radius * Math.sin(endAngle);
                    
                    // 大円弧フラグ (セグメントが半円より大きいか)
                    const largeArc = segAngle > Math.PI ? 1 : 0;
                    
                    // SVG Path コマンド: M 中心 L (x1, y1) A (radius, radius) 0 largeArc 1 (x2, y2) Z
                    const path = `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
                    
                    const color = segmentColors[i % segmentColors.length];
                    
                    return (
                        <path key={i} d={path} fill={color} stroke="#fff" strokeWidth={1} />
                        // TODO: セグメントのテキスト (seg) をSVG <text> 要素で配置する必要があります。
                    );
                })}
            </svg>
            {/* 矢印 (ポインター) */}
            <div style={{ position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)', fontSize: 20 }}>▼</div>
        </div>
    );
}

export default RouletteSpinner;