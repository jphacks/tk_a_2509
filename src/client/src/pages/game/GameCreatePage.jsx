import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import BoardPreview from '../../components/game/BoardPreview';
import { jsPDF } from 'jspdf';
// AI 呼び出しは一旦無効化 (後で再導入可)

export default function GameCreatePage() {
  const navigate = useNavigate();
  const [who, setWho] = useState('father');
  const [periodFrom, setPeriodFrom] = useState('');
  const [periodTo, setPeriodTo] = useState('');
  const [duration, setDuration] = useState('30');
  const [preview, setPreview] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  // AI 関連の状態は不要

  // generate returns the sample preview so caller can immediately use it
  function generate() {
    const sampleCells = Array.from({ length: 12 }).map((_, i) => ({
      id: i + 1,
      title: `マス ${i + 1}`,
      text: i % 3 === 0 ? 'チャレンジ' : (i % 3 === 1 ? 'ヒント' : 'ボーナス'),
      color: i % 2 === 0 ? '#fff' : '#f8fafc'
    }));

    const sample = {
      title: '家族すごろく',
      who,
      period: `${periodFrom || '---'} 〜 ${periodTo || '---'}`,
      duration,
      cells: sampleCells
    };

    setPreview(sample);
    return sample;
  }

  async function generatePdf(usedPreview) {
    const p = usedPreview || preview;
    if (!p) return;

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFontSize(18);
    doc.text(p.title || 'すごろく', 40, 60);
    doc.setFontSize(12);
    doc.text(`対象: ${p.who}`, 40, 90);
    doc.text(`期間: ${p.period}`, 40, 110);
    doc.text(`所要時間: ${p.duration} 分`, 40, 130);

    let y = 170;
    p.cells && p.cells.forEach((c) => {
      if (y > 740) {
        doc.addPage();
        y = 60;
      }
      doc.setFillColor(240,240,240);
      doc.rect(40, y - 14, 500, 36, 'F');
      doc.setTextColor(20,20,20);
      doc.text(`${c.title}: ${c.text}`, 50, y + 8);
      y += 48;
    });

    const blob = doc.output('blob');
    const url = URL.createObjectURL(blob);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    setPdfUrl(url);
  }

  // AI 呼び出しは一旦削除

  return (
    <div style={{ padding: 16, maxWidth: 520, margin: '0 auto', paddingBottom: 120 }}>
      <div style={{ marginBottom: 12 }}>
        <div style={{ width: 28 }} />
        <h2 style={{ margin: '6px 0 6px' }}>ゲーム作成</h2>
        <div style={{ color: '#666', fontSize: 13 }}>家族の投稿を元にオリジナルのボードゲームを作成しましょう</div>
      </div>

      <section style={{ marginTop: 18 }}>
        <div style={{ marginTop: 24 }}>
          <Button
            type="primary"
            onClick={async () => {
              const sample = generate();
              // 生成したら即PDFを表示
              await generatePdf(sample);
            }}
          >
            すごろくを生成する！
          </Button>
        </div>
      </section>

      {preview && (
        <section style={{ marginTop: 18, padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h4>プレビュー</h4>
          {pdfUrl ? (
            <div style={{ border: '1px solid #eee', borderRadius: 6, overflow: 'hidden', marginTop: 8 }}>
              <iframe title="pdf-preview" src={pdfUrl} style={{ width: '100%', height: '480px', border: 0 }} />
            </div>
          ) : (
            <BoardPreview preview={preview} />
          )}
          <div style={{ marginTop: 12 }}>
            <Button onClick={() => alert('ダウンロード（未実装）')} type="outline">プレイ用データをダウンロード</Button>
          </div>
        </section>
      )}

      {/* AI 表示領域は一旦削除 */}

      
    </div>
  );
}
