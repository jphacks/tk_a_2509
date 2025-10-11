import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import EmojiPicker from 'emoji-picker-react';
import { registerAndCreateFamily } from '../../services/familyAuth'; 
import { useFamily } from '../../contexts/FamilyContext';

function generateFamilyId() {
  const rand = Math.random().toString(36).slice(-8).toUpperCase();
  return `${rand}`;
}

export default function CreateFamilyPage() {
  const navigate = useNavigate();
  const { setFamilyId: setCtxFamilyId, setUserId } = useFamily();
  const [familyName, setFamilyName] = useState('');
  const [nickname, setNickname] = useState('');
  const [relation, setRelation] = useState('');
  const [familyId, setFamilyId] = useState(generateFamilyId());
  const [avatar, setAvatar] = useState('👪');
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false); // ★ loading 状態を追加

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
    position: 'relative',
    margin: '8px auto 18px',
    cursor: 'pointer', 
  };

  const editIconStyle = { // ★ 新しい編集アイコンのスタイル
    position: 'absolute',
    bottom: 0,
    right: 0,
    background: 'white',
    borderRadius: '50%',
    padding: '4px',
    border: '1px solid var(--color-surface)',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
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

async function onCreate() { 
    if (loading) return; // ロード中は処理しない

    // 必須フィールドの簡易チェック
    if (!familyName || !nickname || !relation) {
      alert('家族名、ニックネーム、続柄は必須です。');
      return;
    }

    setLoading(true); // ロード開始
    
    try {
    const data = await registerAndCreateFamily({ 
          familyName, 
          nickname, 
          role: relation, 
          familyId, 
          avatar 
      });
      
      console.log('登録成功:', data);
      // persist familyId so other pages can use it
      try {
        setCtxFamilyId(familyId);
      } catch (e) { /* ignore */ }
      // if server returned user id, store it in context for posting
      try {
        const returnedUserId = data?.data?.user?.user_id;
        if (returnedUserId) setUserId(returnedUserId);
      } catch (e) { /* ignore */ }
      alert('家族を作成し、登録に成功しました！');
      navigate(`/timeline/${familyId}`); // 成功したらタイムラインへ遷移
      
    } catch (error) {
      console.error('作成失敗:', error.message);
      alert(`作成失敗: ${error.message}`);
      
    } finally {
      setLoading(false); // 処理が完了したらロードを解除
    }
  }

  const onEmojiClick = (emojiObject) => {
    setAvatar(emojiObject.emoji); // 選択された絵文字をアバターとして設定
    setShowPicker(false);        // ピッカーを非表示にする
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
  <div style={{ width: 28 }} />
        <div style={{ flex: 1, textAlign: 'center', fontWeight: 700 }}>家族を作成</div>
        <div style={{ width: 32 }} />
      </div>

      <div style={iconCircle}>
        <div 
          style={{ fontSize: '42px', padding: '16px' }} // アイコン本体の表示
        >
          {avatar}
        </div>

        <button
          onClick={() => setShowPicker(!showPicker)} // ★ このボタンがトリガー
          style={editIconStyle}
          aria-label="アバターを変更"
        >
          ✏️
        </button> 

        {showPicker && (
          <div style={{ position: 'absolute', zIndex: 100, top: '100px', left: '50%', transform: 'translateX(-50%)' }}>
            <EmojiPicker 
              onEmojiClick={onEmojiClick} 
              // スタイルを調整したい場合はここにプロパティを追加
              height={350}
            />
          </div>
        )}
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
            onClick={() => setFamilyId(generateFamilyId())}
            aria-label="refresh id"
            style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 18 }}
          >🔄</button>
        </div>
        <div style={{ fontSize: 12, color: '#888', margin: '8px 0 18px' }}>※ 他の家族メンバーにこのIDを共有してください</div>

        <Button onClick={onCreate} type="primary" disabled={loading}>
            {loading ? '作成中...' : '家族を作成する'}
        </Button>
      </div>
    </div>
  );
}
