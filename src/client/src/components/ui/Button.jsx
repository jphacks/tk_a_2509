// client/src/components/ui/Button.jsx

function Button({ children, onClick, type = 'primary', disabled = false }) {
  // ボタンの基本スタイル（CSS variables を利用）
  const baseStyle = {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    fontSize: '16px',
    fontWeight: 'bold',
    width: '100%',
    margin: '10px 0',
    transition: 'background-color 0.2s',
    fontFamily: 'var(--font-sans)'
  };

  // type に応じた色の定義（CSS 変数を使う）
  const typeStyles = {
    primary: {
      backgroundColor: 'var(--color-primary)',
      color: 'white',
    },
    secondary: {
      backgroundColor: 'var(--color-accent)',
      color: 'white',
    },
    outline: {
      backgroundColor: 'white',
      color: 'var(--color-primary)',
      border: '2px solid var(--color-primary)'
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