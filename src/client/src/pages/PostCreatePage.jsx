import React, { useState } from 'react';
// ⚠️ 注意: この環境では react-router-dom の useNavigate は動作しないため、
// 実際の挙動はコンソールログで確認するか、ご自身の環境に組み込んでください。
import { useNavigate } from 'react-router-dom'; 
import { useFamily } from '../contexts/FamilyContext';
import axios from 'axios';

// アイコン用のライブラリとしてLucide Reactを想定
// import { X, Send, Smile } from 'lucide-react'; 

// テキストエリアのスタイル
const textareaStyle = {
    width: '100%',
    minHeight: '150px',
    fontSize: '18px',
    padding: '12px',
    border: 'none',
    resize: 'none',
    outline: 'none',
};

// プライマリーボタンのスタイル
const buttonPrimaryStyle = {
    padding: '8px 16px',
    borderRadius: '9999px', // fully rounded
    background: 'var(--color-primary, #007bff)',
    color: 'white',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold',
    transition: 'background-color 0.2s',
    border: 'none',
    opacity: 1,
};

// ディスエーブル状態のスタイル
const buttonDisabledStyle = {
    ...buttonPrimaryStyle,
    opacity: 0.5,
    cursor: 'not-allowed',
};


export default function PostCreatePage() {
    // useNavigate の使用を維持
    const navigate = useNavigate();
    const { familyId } = useFamily();

    const [text, setText] = useState('');
    const [selectedEmoji, setSelectedEmoji] = useState(null);
    const [isPosting, setIsPosting] = useState(false);
    
    // ⭐ 画像機能追加のためのState
    const [selectedFile, setSelectedFile] = useState(null); // 選択されたファイルオブジェクト
    const [previewUrl, setPreviewUrl] = useState(null); // プレビュー用のURL
    const [fileInputKey, setFileInputKey] = useState(Date.now()); // ファイル入力リセット用

    // 現在のユーザー情報（ダミー）
    // userId は認証/登録後に context に保存される想定
    const { userId } = useFamily();
    const currentUser = { 
        username: 'あなた (ママ)', 
        icon_emoji: '👩' 
    };

    // 投稿文字数制限
    const MAX_LENGTH = 280;
    const remainingChars = MAX_LENGTH - text.length;
    
    // ⭐ 画像ファイル選択ハンドラー
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        } else {
            setSelectedFile(null);
            setPreviewUrl(null);
        }
    };

    // ⭐ 画像削除ハンドラー
    const handleRemoveImage = () => {
        // オブジェクトURLを解放してメモリリークを防ぐ
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }
        setSelectedFile(null);
        setPreviewUrl(null);
        // input要素を強制的に再マウントして選択状態をリセット
        setFileInputKey(Date.now()); 
    };

    const handlePost = async () => {
        if (text.trim().length === 0 || isPosting) return;

        setIsPosting(true);
            console.log('投稿内容:', {
            text: text.trim(),
            emoji: selectedEmoji,
            image: selectedFile ? selectedFile.name : null, // 画像ファイル名を追加
            author: currentUser.username,
            timestamp: new Date().toISOString()
        });

            // debug: 確認用に userId を出力
            console.log('current userId (from context/localStorage):', userId);

            // userId がない場合は送信せず、ユーザーに案内
            if (!userId) {
                alert('ユーザーが設定されていません。家族作成または参加をしてから投稿してください。');
                setIsPosting(false);
                return;
            }

            // 実際にサーバに送信
        try {
            const payload = {
                user_id: userId, // ユーザIDがない場合はサーバで404になる
                text: text.trim(),
                image_url: null
            };
            const resp = await axios.post('/api/posts', payload, { headers: { 'Content-Type': 'application/json' } });
            console.log('post response', resp.data);
        } catch (err) {
            console.error('Failed to create post', err.response?.data || err.message);
            alert('投稿に失敗しました。');
            setIsPosting(false);
            return;
        }

        setIsPosting(false);
        // 投稿成功時は familyId に戻す。familyId がない場合は /timeline にフォールバック。
        if (familyId) navigate(`/timeline/${familyId}`);
        else navigate('/timeline');
    };

    const isButtonDisabled = text.trim().length === 0 || remainingChars < 0;

    return (
        <div className="flex flex-col h-screen" style={{ background: 'white' }}>
            {/* ヘッダー (固定) */}
            <header className="flex items-center justify-between p-3 border-b border-gray-100" style={{ padding: 12, borderBottom: '1px solid #eee' }}>
                <div style={{ width: 28 }} />


                {/* ⭐ 投稿ボタンのスタイルに marginLeft: 'auto' を追加して右端に寄せる */}
                <button 
                    onClick={handlePost} 
                    disabled={isButtonDisabled || isPosting}
                    style={{
                        ...(isButtonDisabled || isPosting ? buttonDisabledStyle : buttonPrimaryStyle),
                        marginLeft: 'auto' // ⬅️ これで右端に寄せる
                    }}
                >
                    {isPosting ? '投稿中...' : '投稿'}
                </button>

            </header>

            {/* メインコンテンツ */}
            <main className="flex flex-grow overflow-y-auto" style={{ flexGrow: 1, padding: '12px 0' }}>
                <div style={{ display: 'flex', gap: 10, padding: '0 12px', width: '100%' }}>
                    {/* テキスト入力エリア */}
                    <div style={{ flexGrow: 1 }}>
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            maxLength={MAX_LENGTH}
                            placeholder="いま、どうしてる？（家族に共有しよう）"
                            style={textareaStyle}
                        />

                        {/* 選択した絵文字のプレビュー */}
                        {selectedEmoji && (
                            <div style={{ fontSize: 36, margin: '8px 0', borderLeft: '3px solid #eee', paddingLeft: 8 }}>
                                {selectedEmoji}
                            </div>
                        )}
                        
                        {/* ⭐ 画像プレビューの追加 */}
                        {previewUrl && (
                            <div style={{ 
                                margin: '16px 0', 
                                borderRadius: '12px', 
                                overflow: 'hidden', 
                                border: '1px solid #ddd',
                                maxHeight: '300px',
                                background: '#f9f9f9'
                            }}>
                                <img 
                                    src={previewUrl} 
                                    alt="プレビュー画像" 
                                    style={{ 
                                        width: '100%', 
                                        height: 'auto', 
                                        display: 'block',
                                        objectFit: 'cover'
                                    }} 
                                />
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* フッター (文字数とオプション) */}
            <footer className="border-t border-gray-100 p-3" style={{ borderTop: '1px solid #eee', padding: 12 }}>
                <div className="flex items-center justify-between">
                    {/* オプションボタン (絵文字選択と画像添付) */}
                    <div className="flex gap-4">
                        {/* ⭐ ファイル選択用の隠しinput要素 */}
                        <input
                            key={fileInputKey} // Keyでリセットを可能にする
                            type="file"
                            accept="image/png, image/jpeg, image/gif"
                            onChange={handleFileChange}
                            style={{ display: 'none' }}
                            id="image-upload" // ラベルと紐づけるID
                        />
                        
                        {/* ⭐ ファイル選択をトリガーするボタン (labelを使用) */}
                        <label
                            htmlFor="image-upload"
                            style={{ 
                                background: 'none', 
                                border: 'none', 
                                fontSize: 24, 
                                cursor: 'pointer', 
                                padding: 0, 
                                // 画像が選択されている場合は色が濃くなる
                                opacity: selectedFile ? 1 : 0.6 
                            }}
                            aria-label="画像を追加"
                        >
                            🖼️
                        </label>

                        {/* ⭐ 選択済みの画像を削除するボタン */}
                        {selectedFile && (
                            <button
                                onClick={handleRemoveImage}
                                style={{ 
                                    background: '#f8d7da', 
                                    color: '#721c24',
                                    border: '1px solid #f5c6cb', 
                                    borderRadius: '50%',
                                    width: '30px',
                                    height: '30px',
                                    lineHeight: '1',
                                    fontSize: '18px', 
                                    cursor: 'pointer', 
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    padding: 0
                                }}
                                aria-label="画像を削除"
                            >
                                &times;
                            </button>
                        )}
                    </div>

                    {/* 文字数カウンター */}
                    <div style={{ fontSize: 14, color: remainingChars < 10 ? 'red' : remainingChars < 50 ? 'orange' : '#888' }}>
                        {remainingChars}
                    </div>
                </div>
            </footer>
        </div>
    );
}