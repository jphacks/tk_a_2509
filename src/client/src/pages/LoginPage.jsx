// client/src/pages/LoginPage.jsx (修正)

import LoginForm from '../components/features/Auth/LoginForm'; // 作成したLoginFormをインポート
import Button from '../components/ui/Button'; // Button コンポーネントをインポート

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
    width: '74px',
    height: '74px',
    borderRadius: '50%',
    background: 'white',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    margin: '0 auto 12px auto'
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
            {/* シンプルなアイコンの代替テキスト */}
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#F08080" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" fill="#F08080"/>
            </svg>
          </div>

          <h1 style={{ margin: '6px 0 6px 0', fontSize: '22px', color: 'white' }}>FamilyConnect</h1>
          <div style={subtitle}>家族をつなぐ、思い出をつむぐ</div>

          <div style={whiteButtonWrapper}>
            <div style={controlWidth}>
              <Button type="outline" onClick={() => console.log('create group')}>
                家族グループを作る
              </Button>
            </div>
            <div style={controlWidth}>
              <Button type="secondary" onClick={() => console.log('join group')}>
                グループに参加する
              </Button>
            </div>
          </div>

          <div style={divider} />

          <div style={smallText}>または既存のアカウントでログイン</div>

          {/* 既存 LoginForm をここでは使わず、簡易のグループID入力 + ボタンを実装 */}
          <div style={{ marginTop: '10px', textAlign: 'center' }}>
            <input
              placeholder="XXXXX-XXXXX"
              style={{ width: controlWidth.width, maxWidth: controlWidth.maxWidth, padding: '10px', borderRadius: '8px', border: 'none', marginBottom: '12px', display: 'block', marginLeft: 'auto', marginRight: 'auto' }}
            />

            <div style={{ marginTop: '6px' }}>
              <div style={controlWidth}>
                <Button type="primary" onClick={() => console.log('login')}>
                  ログイン
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;