// client/src/pages/LoginPage.jsx (修正)

import { useNavigate } from 'react-router-dom';
import LoginForm from '../../components/features/Auth/LoginForm'; // 作成したLoginFormをインポート
import Button from '../../components/ui/Button'; // Button コンポーネントをインポート

function LoginPage() {
  const pageStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    backgroundColor: '#F08080'
  };

  const cardStyle = {
    width: '94%',
    maxWidth: '360px',
    background: '#F08080',
    padding: '28px',
    borderRadius: '12px',
    color: 'white'
  };

  const logoCircle = {
    width: '200px',
    height: '200px',
    borderRadius: '50%',
    background: 'transparent',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '0 auto 24px auto'
  };

  const subtitle = {
    color: 'rgba(255,255,255,0.9)',
    fontSize: '13px',
    marginTop: '6px',
    marginBottom: '18px'
  };

  const whiteButtonWrapper = {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '12px',
    alignItems: 'center'
  };

  const controlWidth = {
    width: '86%',
    maxWidth: '320px',
    margin: '0 auto'
  };

  const divider = {
    height: '1px',
    background: 'rgba(255,255,255,0.2)',
    margin: '14px 0'
  };

  const smallText = {
    fontSize: '12px',
    color: 'rgba(255,255,255,0.9)',
    margin: '10px 0'
  };

  // グループID入力と赤いログインボタンを内製して単純に実装
  return (
    <div style={pageStyle}>
      <div style={cardStyle}>

        <div style={{ textAlign: 'center', marginTop: '14px' }}>
          <div style={logoCircle}>
            {/* リポジトリの public/assets に置いた画像を表示。img を親にフィットさせて中央表示 */}
            <img
              src="/assets/dice-icon.PNG"
              alt="ダイスアイコン"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', borderRadius: '50%' }}
              onError={(e) => {
                // 画像が無効/空の場合のフォールバック（簡易SVGを data URL としてセット）
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23F08080" d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>';
              }}
            />
          </div>

          <h1 style={{ margin: '6px 0 6px 0', fontSize: '30px', color: 'white' }}>おかえりすごろく</h1>
          <div style={subtitle}>家族をつなぐ、思い出をつむぐ</div>

          <div style={whiteButtonWrapper}>
            {/** navigate を使って各ページへ遷移 */}
            <LoginButtons />
          </div>
            </div>
          </div>
        </div>
  );
}

function LoginButtons() {
  const navigate = useNavigate();
  return (
    <>
      <div style={{ width: '86%', maxWidth: '320px', margin: '0 auto' }}>
        <Button type="outline" onClick={() => navigate('/create-family')}>
          家族グループを作る
        </Button>
      </div>
      <div style={{ width: '86%', maxWidth: '320px', margin: '0 auto' }}>
        <Button type="secondary" onClick={() => navigate('/join-family')}>
          グループに参加する
        </Button>
      </div>
    </>
  );
}

export default LoginPage;