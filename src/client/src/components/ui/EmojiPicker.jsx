import React, { useMemo } from 'react';

// A lightweight emoji picker that generates emoji glyphs from common Unicode ranges.
// It intentionally avoids an external emoji dataset to remain dependency-free.
// Props:
// - onSelect(emoji: string)
// - onClose()
// - columns (optional)
export default function EmojiPicker({ onSelect, onClose, columns = 8 }) {
  // Define ranges that commonly contain emoji glyphs. This will cover most emojis.
  const ranges = useMemo(() => [
    [0x1F300, 0x1F5FF], // Misc Symbols and Pictographs
    [0x1F600, 0x1F64F], // Emoticons
    [0x1F680, 0x1F6FF], // Transport & Map
    [0x2600, 0x26FF],   // Misc symbols
    [0x2700, 0x27BF],   // Dingbats
    [0x1F900, 0x1F9FF], // Supplemental Symbols and Pictographs
    [0x1FA70, 0x1FAFF], // Symbols and Pictographs Extended-A
  ], []);

  const emojis = useMemo(() => {
    const list = [];
    ranges.forEach(([start, end]) => {
      for (let cp = start; cp <= end; cp++) {
        try {
          const ch = String.fromCodePoint(cp);
          // Filter out control/variation characters and keep glyphs of length 2 or 1
          if (ch && ch.length <= 2) list.push(ch);
        } catch (e) {
          // ignore invalid codepoints
        }
      }
    });
    // Remove obvious duplicates and limit to a practical maximum to avoid rendering too slowly.
    const uniq = Array.from(new Set(list));
    // Keep up to 3000 items to be exhaustive but avoid total freeze.
    return uniq.slice(0, 3000);
  }, [ranges]);

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <div style={{ fontWeight: 600 }}>絵文字を選ぶ</div>
          <button onClick={onClose} style={closeButtonStyle}>閉じる</button>
        </div>
        <div style={{ marginTop: 8, marginBottom: 8 }}>
          <div style={{ maxHeight: '55vh', overflow: 'auto' }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${columns}, 1fr)`,
              gap: 6,
            }}>
              {emojis.map((emoji, i) => (
                <button
                  key={i}
                  onClick={() => { onSelect(emoji); onClose(); }}
                  style={emojiButtonStyle}
                  aria-label={`emoji-${i}`}>
                  <span style={{ fontSize: 20 }}>{emoji}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.35)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 9999,
};

const modalStyle = {
  background: 'white',
  borderRadius: 12,
  width: 'min(920px, 95vw)',
  padding: 12,
  boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
};

const headerStyle = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const closeButtonStyle = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  color: '#333',
};

const emojiButtonStyle = {
  border: '1px solid #eee',
  borderRadius: 8,
  padding: 8,
  background: 'white',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
