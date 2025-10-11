import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';

export default function GameCreatePage() {
  const navigate = useNavigate();
  const [who, setWho] = useState('father');
  const [periodFrom, setPeriodFrom] = useState('');
  const [periodTo, setPeriodTo] = useState('');
  const [duration, setDuration] = useState('30');
  const [preview, setPreview] = useState(null);

  function generate() {
    // 簡易プレビュー生成（実際は API 呼び出しで画像や PDF を作る想定）
    const sample = {
      title: '家族すごろく',
      who,
      period: `${periodFrom || '---'} 〜 ${periodTo || '---'}`,
      duration
    };
    setPreview(sample);
  }

  return (
    <div style={{ padding: 16, maxWidth: 520, margin: '0 auto', paddingBottom: 120 }}>
      <div style={{ marginBottom: 12 }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', fontSize: 20 }}>←</button>
        <h2 style={{ margin: '6px 0 6px' }}>ゲーム作成</h2>
        <div style={{ color: '#666', fontSize: 13 }}>家族の投稿を元にオリジナルのボードゲームを作成しましょう</div>
      </div>

      <section style={{ marginTop: 18 }}>
 

        <div style={{ marginTop: 24 }}>
          <Button type="primary" onClick={generate}>すごろくを生成する！</Button>
        </div>
      </section>

      {preview && (
        <section style={{ marginTop: 18, padding: 12, borderRadius: 8, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
          <h4>プレビュー</h4>
          <div>タイトル: {preview.title}</div>
          <div>対象: {preview.who}</div>
          <div>期間: {preview.period}</div>
          <div>所要時間: {preview.duration} 分</div>
          <div style={{ marginTop: 12 }}>
            <Button onClick={() => alert('ダウンロード（未実装）')} type="outline">プレイ用データをダウンロード</Button>
          </div>
        </section>
      )}
    </div>
  );
}
