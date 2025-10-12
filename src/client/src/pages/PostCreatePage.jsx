// client/src/pages/PostCreatePage.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function PostCreatePage() {
  const navigate = useNavigate();

  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const MAX_CHARS = 500;

  const handleTextChange = (e) => {
    if (e.target.value.length <= MAX_CHARS) {
      setText(e.target.value);
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleCancel = () => {
    navigate(-1); // Go back to the previous page
  };

  const handlePost = () => {
    console.log('Posting:', { text, imageFile });
    alert('Posted!');
    navigate('/timeline'); // Go to timeline after posting
  };
  
  const isPostDisabled = text.trim() === '';

  const pageStyle = {
    background: '#fff',
    minHeight: '100vh',
    padding: '16px',
    boxSizing: 'border-box',
  };

  const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  };

  const textButtonStyle = {
    background: 'none',
    border: 'none',
    color: '#333',
    fontSize: '16px',
    cursor: 'pointer',
  };

  const titleStyle = {
    fontSize: '18px',
    fontWeight: 'bold',
    margin: 0,
  };

  const postButtonStyle = {
    background: isPostDisabled ? '#a0c7ff' : '#007aff',
    color: 'white',
    border: 'none',
    borderRadius: '20px',
    padding: '8px 18px',
    fontSize: '16px',
    fontWeight: 'bold',
    cursor: isPostDisabled ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s',
  };

  const textareaStyle = {
    width: '100%',
    height: '150px',
    border: 'none',
    resize: 'none',
    fontSize: '16px',
    fontFamily: 'inherit',
    padding: '0',
    boxSizing: 'border-box',
    outline: 'none',
  };

  const charCountStyle = {
    textAlign: 'right',
    color: '#888',
    fontSize: '14px',
    marginBottom: '16px',
  };
  
  const photoInputLabelStyle = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    border: '2px dotted #ccc',
    borderRadius: '12px',
    padding: '16px',
    cursor: 'pointer',
    color: '#555',
  };

  const imagePreviewStyle = {
    maxWidth: '100px',
    maxHeight: '100px',
    marginTop: '16px',
    borderRadius: '8px',
  };

  return (
    <div style={pageStyle}>
      <header style={headerStyle}>
        <button style={textButtonStyle} onClick={handleCancel}>
          × キャンセル
        </button>
        <h1 style={titleStyle}>新規投稿</h1>
        <button 
          style={postButtonStyle} 
          onClick={handlePost} 
          disabled={isPostDisabled}
        >
          投稿
        </button>
      </header>

      <main>
        <textarea
          style={textareaStyle}
          placeholder="今日の出来事や写真をシェアしよう..."
          value={text}
          onChange={handleTextChange}
        />
        <div style={charCountStyle}>
          {text.length}/{MAX_CHARS}
        </div>

        <label htmlFor="photo-upload" style={photoInputLabelStyle}>
          <span>📷 写真を追加</span>
          <span style={{fontSize: '20px', fontWeight: 'bold'}}>＋</span>
        </label>
        <input
          id="photo-upload"
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleImageChange}
        />

        {imageFile && (
          <div>
            <p style={{marginTop: '16px', color: '#555'}}>プレビュー:</p>
            <img 
              src={URL.createObjectURL(imageFile)} 
              alt="Preview"
              style={imagePreviewStyle}
            />
          </div>
        )}
      </main>
    </div>
  );
}

export default PostCreatePage;