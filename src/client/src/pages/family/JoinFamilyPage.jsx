import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import EmojiPicker from 'emoji-picker-react';
import { joinExistingFamily } from '../../services/familyAuth'; 
import { useFamily } from '../../contexts/FamilyContext';

export default function JoinFamilyPage() {
  const navigate = useNavigate();
  const { setFamilyId: setCtxFamilyId, setUserId } = useFamily();
  const [familyId, setFamilyId] = useState('');
  const [nickname, setNickname] = useState('');
  const [relation, setRelation] = useState('');
  const [avatar, setAvatar] = useState('👪');
  const [showPicker, setShowPicker] = useState(false); 
    const [loading, setLoading] = useState(false);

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

  async function onJoin() {
  // 必須フィールドの簡易チェック
  if (!familyId || !nickname || !relation) {
    alert('家族ID、ニックネーム、続柄は必須です。');
    return;
  }

  setLoading(true); // ロード開始

  // ★ API呼び出しの実行
  try {
    const data = await joinExistingFamily({ 
        familyId, 
        nickname, 
        role: relation, 
        avatar 
    });
    
    console.log('参加入成功:', data);
    // persist familyId in context/localStorage
    try { setCtxFamilyId(familyId); } catch (e) { /* ignore */ }
    // if server returned user id, persist it too
    try {
      const returnedUserId = data?.data?.user?.user_id;
      if (returnedUserId) setUserId(returnedUserId);
    } catch (e) { /* ignore */ }
    alert('家族グループへの参加に成功しました！');
    navigate(`/timeline/${familyId}`); // 成功したらタイムラインへ遷移

  } catch (error) {
    console.error('参加失敗:', error.message);
    alert(`参加失敗: ${error.message}`);
    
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
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer' }}>←</button>
       
        <div style={{ width: 32 }} />
      </div>
      <div style={{ margin: '20px 0 40px' }}>
      <div style={titleStyle}>家族に参加しよう</div>
      <div style={subtitleStyle}>家族IDを入力して、<br />
あなたの家族グループに参加してください</div>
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

      <div style={{ textAlign: 'center', fontSize: 12, color: '#666', marginTop: 10, marginBottom: 20 }}>
        プロフィールアイコンをタップして変更
      </div>



      <div>
        <div style={sectionLabel}>家族ID</div>
        <Input
          placeholder="例: TANAKA-2024-ABC"
          value={familyId}
          onChange={(e) => setFamilyId(e.target.value)}
        />
        <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>※ 家族の管理者から家族IDを教えてもらってください</div>

        <div style={sectionLabel}>あなたの情報</div>
        <div style={{ fontSize: 14, marginBottom: 6 }}>ニックネーム</div>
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

        <Button onClick={onJoin} type="primary" disabled={loading}>
          {loading ? '参加中...' : '家族に参加する'}
        </Button>
      </div>
    </div>
  );
}