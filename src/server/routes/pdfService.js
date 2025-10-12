/**
 * PDF生成コアサービス (generateBoardPdf 関数)
 *
 * Node.js環境と pdf-lib を想定。
 * 実際には 'pdf-lib', 'node-fetch' などのライブラリが必要です。
 * * 🚨 注意:
 * 1. 日本語フォントは StandardFonts に含まれていません。実際にはフォントファイル（.ttfなど）の埋め込みが必要です。
 * 2. 画像のダウンロードと埋め込み（item.imageがある場合）の処理は複雑なため、シミュレーションとしています。
 */
// 実際の環境では以下のインポートが必要です:
// import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
// import fetch from 'node-fetch'; 

// PDFDocオブジェクトをグローバルに利用できるものと仮定
const { PDFDocument, rgb, StandardFonts, degrees } = require('pdf-lib');


// ----------------------------------------------------
// 1. 固定座標の定義 (A4縦: 595 x 842pt を前提としたデモ座標)
// ----------------------------------------------------

/**
 * マスIDと座標の固定マッピングデータ。
 * 座標はPDFの左下 (0, 0) を基準としたポイント単位。
 * @param {number} id マス番号 (1から25)
 * @returns {{x: number, y: number, width: number} | null} 座標情報
 */
function getFixedCoordinates(id) {
    // 座標は、提供されたPDF画像とA4サイズを前提に「テキストの左上角」を推定
    // テキストはマスの上部中央付近から開始する想定です。
    const coordinates = {
        // マスID: [X座標, Y座標 (下から), テキスト最大幅]
        1: { x: 120, y: 720, width: 70 },
        2: { x: 200, y: 720, width: 140 }, // 特殊マス（横長）を想定
        3: { x: 350, y: 720, width: 70 },
        4: { x: 420, y: 720, width: 70 },
        5: { x: 490, y: 720, width: 70 },
        
        6: { x: 490, y: 640, width: 70 },
        7: { x: 420, y: 640, width: 70 },
        8: { x: 350, y: 640, width: 70 },
        9: { x: 280, y: 640, width: 70 },
        10: { x: 210, y: 640, width: 70 },

        11: { x: 140, y: 640, width: 70 },
        12: { x: 70, y: 640, width: 70 },
        13: { x: 70, y: 560, width: 70 },
        14: { x: 140, y: 560, width: 70 },
        15: { x: 210, y: 560, width: 70 },

        16: { x: 280, y: 560, width: 70 },
        17: { x: 350, y: 560, width: 70 },
        18: { x: 420, y: 560, width: 70 },
        19: { x: 490, y: 560, width: 70 },
        20: { x: 490, y: 480, width: 70 },

        21: { x: 420, y: 480, width: 70 },
        22: { x: 350, y: 480, width: 70 },
        23: { x: 200, y: 480, width: 140 }, // 特殊マス（横長）を想定
        24: { x: 120, y: 480, width: 70 },
        25: { x: 50, y: 400, width: 140 }, // 特殊マス（横長、ゴール付近）を想定
    };
    
    // Y座標はテキストの上端を想定しているため、フォントサイズ分調整が必要
    const textOffset = 10; 

    const coord = coordinates[id];
    if (coord) {
        return {
            x: coord.x,
            // Y座標を調整: PDFのY軸は下向きなので、上端から少し下げてテキストを開始
            y: coord.y - textOffset, 
            width: coord.width,
            // 画像の位置も追加 (テキストの下に配置を想定)
            imageY: coord.y - 70, 
            imageSize: 40 
        };
    }
    return null;
}


// ----------------------------------------------------
// 2. PDF生成処理のメイン関数
// ----------------------------------------------------

/**
 * マス目JSONデータを基に、PDFを生成する具体的な処理
 * @param {object[]} board マス目データ ({ id, text, image } の配列)
 * @returns {Promise<Uint8Array>} 生成されたPDFのバイナリデータ
 */
async function generateBoardPdf(board) {
    // テンプレートPDFのバイナリデータ (実際はファイルから読み込む)
    const TEMPLATE_PDF_BYTES = new Uint8Array([/* テンプレートPDFのバイナリデータ */]);
    
    // 1. テンプレートPDFをロード
    // 🚨 テンプレートをロードし、既存のページに描画する場合
    // const pdfDoc = await PDFDocument.load(TEMPLATE_PDF_BYTES);
    // const pages = pdfDoc.getPages();
    // const page = pages[0];

    // 🚨 デモではテンプレートPDFのバイナリデータがないため、新しいPDFを作成して処理をシミュレーションします
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4サイズでページ作成
    
    // 2. フォントの埋め込み (ここではHelveticaを使用)
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    // 3. マス目データを反復処理してPDFに書き込み
    for (const item of board) {
        const id = item.id;
        const coords = getFixedCoordinates(id);

        if (!coords) continue;

        // --- 描画処理 ---
        
        // 1. マス番号の書き込み (デバッグ用)
        page.drawText(`${id}.`, {
            x: coords.x - 20, // マスの左外に表示
            y: coords.y,
            size: 8,
            font: font,
            color: rgb(0.5, 0.5, 0.5),
        });

        // 2. メインテキストの書き込み
        page.drawText(item.text, {
            x: coords.x,
            y: coords.y,
            maxWidth: coords.width,
            lineHeight: 12,
            size: 10,
            font: font,
            color: rgb(0, 0, 0),
        });

        // 3. 画像の挿入 (imageフィールドにURLがある場合)
        if (item.image) {
            // 画像の代わりに枠を描画（シミュレーション）
             page.drawRectangle({
                x: coords.x + coords.width / 2 - coords.imageSize / 2, // マスの中央に配置
                y: coords.imageY,
                width: coords.imageSize,
                height: coords.imageSize,
                color: rgb(0.2, 0.4, 0.8), // 青色
                opacity: 0.6,
                borderWidth: 1
            });
        }
    }

    // 4. PDFのバイナリデータを取得して返す
    return pdfDoc.save();
}

// module.exports = { generateBoardPdf }; 
