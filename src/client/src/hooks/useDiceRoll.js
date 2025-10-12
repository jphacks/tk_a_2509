// client/src/hooks/useDiceRoll.js (修正版)

import { useState, useEffect } from 'react'; // useEffect を追加

const ANIMATION_DURATION = 2000; // アニメーション時間 (2秒で十分)
const MAX_VALUE = 6;

const useDiceRoll = () => {
  const [result, setResult] = useState(null);
  const [isRolling, setIsRolling] = useState(false);
  const [currentDisplay, setCurrentDisplay] = useState(1); // ★現在表示する数字

  // 回転中の数字の切り替えロジック
  useEffect(() => {
    let intervalId;
    if (isRolling) {
      // 50msごとに数字をランダムに切り替える
      intervalId = setInterval(() => {
        // 1から6のランダムな数字をセット
        setCurrentDisplay(Math.floor(Math.random() * MAX_VALUE) + 1);
      }, 50);
    }
    // コンポーネントがクリーンアップされるときや isRolling が false になるときにインターバルを解除
    return () => clearInterval(intervalId);
  }, [isRolling]);

  const startRoll = () => {
    if (isRolling) return;

    setIsRolling(true);
    setResult(null);

    // 1. 最終結果を決定
    const finalResult = Math.floor(Math.random() * MAX_VALUE) + 1;

    // 2. 2秒間 (2000ms) 回転させた後、停止して結果を表示
    setTimeout(() => {
      setIsRolling(false);
      setCurrentDisplay(finalResult); // ★最終結果にピタッと合わせる
      setResult(finalResult);
    }, ANIMATION_DURATION);
  };

  // 戻り値に currentDisplay を追加
  return { result, isRolling, startRoll, currentDisplay };
};

export default useDiceRoll;