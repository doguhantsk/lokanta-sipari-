import React, { useRef, useEffect, useState } from 'react';
import jsQR from 'jsqr';
import './QRScanner.css';

function QRScanner({ onQRScanned }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        setError('Kamera açılmadı. Lütfen izin verin.');
        console.error('Kamera hatası:', err);
      }
    };

    startCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        videoRef.current.srcObject.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    const scanQR = () => {
      if (videoRef.current && canvasRef.current) {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        if (videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

          const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height);

          if (code) {
            onQRScanned(code.data);
          }
        }
      }

      setTimeout(scanQR, 500);
    };

    scanQR();
  }, [onQRScanned]);

  return (
    <div className="qr-scanner">
      <div className="scanner-container">
        <h1>📱 QR Kodu Okut</h1>
        <p>Masanın QR kodunu okutunuz</p>

        {error && <div className="error-message">{error}</div>}

        <video
          ref={videoRef}
          className="video-stream"
          autoPlay
          playsInline
        />
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        <div className="scanner-overlay">
          <div className="scanner-frame"></div>
        </div>

        <div className="scanner-info">
          <p>✓ Masa numarası bağlanacaktır</p>
          <p>✓ Hesap açmanıza gerek yok</p>
          <p>✓ Hızlı ve kolay sipariş</p>
        </div>
      </div>
    </div>
  );
}

export default QRScanner;
