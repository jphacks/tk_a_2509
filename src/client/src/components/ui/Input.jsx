// client/src/components/ui/Input.jsx

function Input({ label, type = 'text', value, onChange, placeholder, required = false }) {
  const inputStyle = {
    padding: '12px',
    width: '100%',
    boxSizing: 'border-box', // paddingを含めて幅100%にする
    margin: '8px 0 15px 0',
    border: '1px solid var(--color-surface)',
    borderRadius: '4px',
    fontSize: '16px',
  };

  const labelStyle = {
    display: 'block',
    fontWeight: 'bold',
    marginBottom: '5px',
    color: 'var(--color-text)'
  };

  return (
    <div className="input-group">
      {/* label プロパティがあればラベルを表示 */}
      {label && <label style={labelStyle}>{label}</label>}
      <input
        type={type}
        value={value}
        onChange={onChange} // 親コンポーネントの状態を更新する関数
        placeholder={placeholder}
        required={required}
        style={inputStyle}
      />
    </div>
  );
}

export default Input;