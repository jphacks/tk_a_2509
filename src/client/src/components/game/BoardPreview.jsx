import React from 'react';

// シンプルなボードプレビューコンポーネント
export default function BoardPreview({ preview }) {
  if (!preview) return null;

  const { title, who, period, duration, cells = [] } = preview;

  return (
    <div style={{ padding: 12 }}>
      <div style={{ marginBottom: 8 }}>
        <h3 style={{ margin: '6px 0' }}>{title}</h3>
        <div style={{ color: '#666', fontSize: 13 }}>{who}・{period}・{duration}分</div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 8,
        marginTop: 12,
      }}>
        {cells.map((c) => (
          <div key={c.id} style={{
            minHeight: 80,
            borderRadius: 8,
            background: c.color || '#fff',
            border: '1px solid rgba(0,0,0,0.08)',
            padding: 8,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            textAlign: 'center',
            boxShadow: '0 1px 4px rgba(0,0,0,0.04)'
          }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>{c.title || `マス ${c.id}`}</div>
            <div style={{ fontSize: 13, color: '#333' }}>{c.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
