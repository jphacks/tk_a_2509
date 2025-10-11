import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';

function generateFamilyId(name = '') {
  // 簡易的なID生成（頭文字 + 年 + ランダム3文字）
  const initials = name
    .split(' ')
    .map((s) => s[0] || '')
    .join('')
    .toUpperCase()
    .slice(0, 6) || 'FAM';
  const year = new Date().getFullYear();
  const rand = Math.random().toString(36).slice(-3).toUpperCase();
  return `${initials}-${year}-${rand}`;
}

export default function CreateFamilyPage() {
  const navigate = useNavigate();
  const [familyName, setFamilyName] = useState('');
  const [nickname, setNickname] = useState('');
  const [relation, setRelation] = useState('');
  const [familyId, setFamilyId] = useState(generateFamilyId());

  const containerStyle = {
    maxWidth: '480px',
    margin: '0 auto',
    padding: '20px',
  };

  const headerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '20px',
  };

  const titleStyle = {
    textAlign: 'center',
    fontWeight: '700',
    fontSize: '20px',
    margin: '12px 0 6px',
  };

  const subtitleStyle = {
    color: '#666',
    textAlign: 'center',
    marginBottom: '24px',
  };

  const iconCircle = {
    width: '96px',
    height: '96px',
    borderRadius: '50%',
    background: '#FFF3D6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '8px auto 18px',
  };

  const sectionLabel = { fontWeight: '700', margin: '12px 0 6px' };

  const idBox = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    border: '1px solid #e6e6e6',
    borderRadius: '8px',
    padding: '10px',
    background: '#fff',
  };

  const idText = { flex: 1, color: '#333', fontWeight: 600 };

  function onCreate() {
    // TODO: API 呼び出しで家族を作成する実装を追加
    // 仮に作成成功したら、ホームに戻る
    console.log('create family', { familyName, nickname, relation, familyId });
    navigate('/');
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 20 }}>←</button>
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 700 }}>家族を作成</div>
        <div style={{ width: 32 }} />
      </div>

      <div style={iconCircle}>
        <svg width="42" height="42" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 11L12 3l9 8v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-9z" stroke="#F39C12" strokeWidth="1.2" fill="none" />
        </svg>
      </div>

      <div style={titleStyle}>新しい家族を作成</div>
      <div style={subtitleStyle}>あなたの家族専用のグループを作って、
        大切な瞬間を共有しましょう</div>

      <div>
        <div style={sectionLabel}>家族名</div>
        <Input
          placeholder="例: 田中ファミリー"
          value={familyName}
          onChange={(e) => setFamilyName(e.target.value)}
        />
        <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>※ 後から変更できます</div>

        <div style={sectionLabel}>管理者情報</div>
        <div style={{ fontSize: 14, marginBottom: 6 }}>あなたのニックネーム</div>
        <Input
          placeholder="例: お父さん、太郎"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
        />

        <div style={{ fontSize: 14, marginBottom: 6 }}>続柄・関係</div>
        <Input
          placeholder="例: 父、母"
          value={relation}
          onChange={(e) => setRelation(e.target.value)}
        />

        <div style={{ marginTop: 6, marginBottom: 8, fontWeight: 700 }}>生成される家族ID</div>
        <div style={idBox}>
          <div style={idText}>{familyId}</div>
          <button
            onClick={() => setFamilyId(generateFamilyId(familyName))}
            aria-label="refresh id"
            style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18 }}
          >🔄</button>
        </div>
        <div style={{ fontSize: 12, color: '#888', margin: '8px 0 18px' }}>※ 他の家族メンバーにこのIDを共有してください</div>

        <Button onClick={onCreate} type="primary">家族を作成する</Button>
      </div>
    </div>
  );
}
