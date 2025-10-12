import React, { useState, useEffect } from 'react';
// ⚠️ 注意: この環境では react-router-dom の useNavigate は動作しないため、
// 実際の挙動はコンソールログで確認するか、ご自身の環境に組み込んでください。
import { useNavigate } from 'react-router-dom'; 
import { useFamily } from '../contexts/FamilyContext';
import { supabase } from '../../supabaseClient';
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
    const MAX_LENGTH = 500;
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

    // Supabase storage にアップロードして公開URLを返す
    const uploadImageToSupabase = async (file) => {
        if (!file) return null;
        // ファイル名をユニークにする
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}_${Math.random().toString(36).slice(2,8)}.${fileExt}`;
        const filePath = fileName;

        // Debug log: file meta
        try {
            console.log('Uploading file to Supabase', { name: file.name, size: file.size, type: file.type, filePath });
        } catch (e) {
            console.log('Uploading file (could not read meta)', e);
        }

        // アップロード
        const { data: uploadData, error: uploadError } = await supabase.storage.from('post_image').upload(filePath, file, { cacheControl: '3600', upsert: false });
        console.log('supabase upload result', { uploadData, uploadError });
        if (uploadError) {
            console.error('Supabase upload error', uploadError);
            throw uploadError;
        }

        // 公開URLを取得する (互換性のためいくつかの形を試す)
        let publicUrl = null;
        try {
            const publicRes = supabase.storage.from('post_image').getPublicUrl(filePath);
            // すぐに値が取れる場合と Promise を返す場合があるため両方処理
            const maybe = publicRes?.then ? await publicRes : publicRes;
            publicUrl = maybe?.data?.publicUrl || maybe?.publicURL || maybe?.public_url || null;
            console.log('getPublicUrl result', publicUrl, maybe);
        } catch (e) {
            console.warn('getPublicUrl error', e);
        }

        // もし publicUrl が取れなければ、Supabase URL を組み立てる（パブリックバケット前提）
        if (!publicUrl) {
            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
            if (supabaseUrl) {
                publicUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/post_image/${encodeURIComponent(filePath)}`;
            }
        }

        return publicUrl;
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

            // 画像が選択されていれば Supabase にアップロードして公開URL を取得
        let imageUrl = null;
        if (selectedFile) {
            try {
                imageUrl = await uploadImageToSupabase(selectedFile);
                console.log('uploaded image url', imageUrl);
            } catch (err) {
                console.error('Image upload failed', err);
                alert('画像のアップロードに失敗しました。');
                setIsPosting(false);
                return;
            }
        }

        // 実際にサーバに送信
        try {
            const payload = {
                user_id: userId, // ユーザIDがない場合はサーバで404になる
                text: text.trim(),
                image_url: imageUrl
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

    // Debug: log supabase auth session/user on mount so we can see auth state in console
    useEffect(() => {
        (async () => {
            try {
                const sess = await supabase.auth.getSession();
                console.log('DEBUG supabase.auth.getSession()', sess);
                // If session exists but client doesn't have it set, set it explicitly (debug helper)
                if (sess?.data?.session) {
                    try {
                        await supabase.auth.setSession({
                            access_token: sess.data.session.access_token,
                            refresh_token: sess.data.session.refresh_token
                        });
                        console.log('DEBUG: supabase.auth.setSession() called');
                    } catch (e) {
                        console.warn('DEBUG: supabase.auth.setSession failed', e);
                    }
                }

                const user = await supabase.auth.getUser();
                console.log('DEBUG supabase.auth.getUser()', user);
            } catch (e) {
                console.warn('DEBUG: supabase auth check failed', e);
            }
        })();
    }, []);

    return (
        <div style={{ minHeight: '100vh', background: 'white', display: 'flex', flexDirection: 'column' }}>
            {/* Header */}
            <header style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', paddingTop: 'calc(12px + env(safe-area-inset-top))', borderBottom: '1px solid #eee' }}>
                <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 16, cursor: 'pointer' }}>←</button>
                <div style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', fontWeight: 700, pointerEvents: 'none' }}>新規投稿</div>
                <button onClick={handlePost} disabled={isButtonDisabled || isPosting} style={{ ...(isButtonDisabled || isPosting ? buttonDisabledStyle : buttonPrimaryStyle) }}>{isPosting ? '投稿中...' : '投稿'}</button>
            </header>

            {/* Content */}
            <main style={{ flex: 1, padding: '16px', paddingBottom: 'calc(16px + env(safe-area-inset-bottom))', overflowY: 'auto' }}>
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', right: 0, top: 0, fontSize: 12, color: remainingChars < 10 ? 'red' : remainingChars < 50 ? 'orange' : '#888' }}>{text.length}/{MAX_LENGTH}</div>
                    <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_LENGTH} placeholder="今何してる？家族に共有しよう" style={{ width: '100%', minHeight: 120, padding: 12, fontSize: 16, border: 'none', outline: 'none' }} />
                </div>

                {/* Photo add box */}
                <div style={{ marginTop: 20 }}>
                    <input key={fileInputKey} type="file" accept="image/png, image/jpeg, image/gif" onChange={handleFileChange} style={{ display: 'none' }} id="image-upload" />
                    <label htmlFor="image-upload" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px dashed #ddd', borderRadius: 8, padding: '12px 16px', color: '#666', cursor: 'pointer' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <span style={{ fontSize: 16 }}>🖼️</span>
                            <span>写真を追加</span>
                        </div>
                        <span style={{ fontSize: 20, color: '#999' }}>＋</span>
                    </label>
                </div>

                {/* preview */}
                {previewUrl && (
                    <div style={{ marginTop: 16, borderRadius: 12, overflow: 'hidden', border: '1px solid #ddd' }}>
                        <img src={previewUrl} alt="preview" style={{ width: '100%', display: 'block' }} />
                        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: 8 }}>
                            <button onClick={handleRemoveImage} style={{ background: '#f8d7da', border: '1px solid #f5c6cb', borderRadius: 6, padding: '4px 8px' }}>削除</button>
                        </div>
                    </div>
                )}
            </main>

            {/* Spacer for footer / safe-area */}
            <div style={{ height: 'calc(12px + env(safe-area-inset-bottom))' }} />
        </div>
    );
}