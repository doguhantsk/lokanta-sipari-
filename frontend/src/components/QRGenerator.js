import React from 'react';
import QRCode from 'qrcode.react';
import './QRGenerator.css';

function QRGenerator() {
  const [tableNumber, setTableNumber] = React.useState(1);
  const [qrValue, setQrValue] = React.useState('table_1');

  const generateQR = () => {
    const num = parseInt(tableNumber);
    if (num > 0) {
      setQrValue(`table_${num}`);
    }
  };

  const downloadQR = () => {
    const svg = document.querySelector('canvas');
    const url = svg.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `masa_${tableNumber}_qr.png`;
    link.href = url;
    link.click();
  };

  const generateAllQRs = () => {
    // 20 masa için QR kod üretmek
    const tableCount = parseInt(document.querySelector('.table-count-input').value) || 20;
    
    for (let i = 1; i <= tableCount; i++) {
      setTimeout(() => {
        const element = document.querySelector('canvas');
        if (element) {
          const url = element.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `masa_${i}_qr.png`;
          link.href = url;
          link.click();
        }
      }, i * 500);
    }
  };

  return (
    <div className="qr-generator">
      <div className="generator-container">
        <h1>📱 QR Kod Üretici</h1>
        <p>Masalar için QR kod üretiniz ve yazdırınız</p>

        <div className="generator-form">
          <div className="form-group">
            <label>Masa Numarası:</label>
            <input
              type="number"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              min="1"
              max="100"
            />
          </div>

          <button onClick={generateQR} className="generate-btn">
            Oluştur
          </button>
        </div>

        <div className="qr-display">
          <div className="qr-code">
            <QRCode
              value={qrValue}
              size={300}
              level="H"
              includeMargin={true}
              renderAs="canvas"
            />
          </div>
          <p className="qr-text">Masa #{tableNumber}</p>
        </div>

        <div className="generator-actions">
          <button onClick={downloadQR} className="download-btn">
            ⬇️ İndir
          </button>
          <button onClick={() => window.print()} className="print-btn">
            🖨️ Yazdır
          </button>
        </div>

        <div className="batch-generate">
          <h3>Toplu Oluştur</h3>
          <div className="batch-form">
            <input
              type="number"
              className="table-count-input"
              placeholder="Kaç masa için?"
              defaultValue="20"
              min="1"
              max="100"
            />
            <button onClick={generateAllQRs} className="batch-btn">
              Tümünü Oluştur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QRGenerator;
