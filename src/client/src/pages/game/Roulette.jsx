// client/src/pages/GameRoulettePage.jsx

// ... (他のインポート)
import useDiceRoll from '../../hooks/useDiceRoll';
import RouletteSpinner from '../../components/game/RouletteSpinner'; // ルーレットスピナーコンポーネントのインポート 

function GameRoulettePage() {
  // ★ 新しいフックの戻り値を受け取る
  const { result, isRolling, startRoll, spinCount, ANIMATION_DURATION } = useDiceRoll(1, 'user123'); // 仮の gameId と userId
  const segments = ['1','2','3','4','5','6'];

  return (
    <div style={{ textAlign: 'center', padding: '20px' }}>
      <h1>家族ルーレット</h1>

      <RouletteSpinner 
        segments={segments} 
        isRolling={isRolling} 
        finalResult={result} 
        spinCount={spinCount} // ★ 新しい状態を渡す
        ANIMATION_DURATION={ANIMATION_DURATION} // ★ 時間を渡す
      />

      {isRolling && <p>回転中...</p>}
      
       {result && <h2>出た目: {segments[(result - 1) % segments.length]}</h2>}
      
      <button 
        onClick={startRoll} 
        disabled={isRolling}
        style={{ padding: '15px', fontSize: '20px', marginTop: '30px' }}
      >
        {isRolling ? '回しています...' : 'ルーレットを回す'}
      </button>
    </div>
  );
}
export default GameRoulettePage;