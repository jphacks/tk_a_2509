// client/src/components/ui/Button.jsx

function Button({ children, onClick, type = 'primary', disabled = false }) {
  // ボタンの基本スタイル
  const baseStyle = {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1, // disabled の場合は薄くする
    fontSize: '16px',
    fontWeight: 'bold',
    width: '100%', // フォーム内で使いやすいように幅100%に設定
    margin: '10px 0',
    transition: 'background-color 0.2s'
  };

  // type に応じた色の定義
  const typeStyles = {
    primary: { // 赤系のメインカラー (ログインボタンなど)
      backgroundColor: '#E74C3C', 
      color: 'white',
    },
    secondary: { // 青系の決定ボタンやサブアクション
      backgroundColor: '#3498DB', 
      color: 'white',
    },
    outline: { // 外枠だけのボタン
      backgroundColor: 'white',
      color: '#E74C3C',
      border: '2px solid #E74C3C',
    }
  };

  const style = {
    ...baseStyle,
    ...typeStyles[type]
  };

  return (
    <button style={style} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;