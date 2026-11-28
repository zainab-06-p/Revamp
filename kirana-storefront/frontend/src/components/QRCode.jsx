import { useEffect, useRef, useState } from 'react';
import QRCodeLib from 'qrcode';

export default function QRCode({ url }) {
  const canvasRef = useRef(null);
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    if (!url || !canvasRef.current) {
      return;
    }

    QRCodeLib.toCanvas(canvasRef.current, url, {
      width: 220,
      margin: 2,
      color: {
        dark: '#b8860b',
        light: '#ffffff'
      }
    });

    QRCodeLib.toDataURL(url, { width: 220 }).then(setDataUrl).catch(() => {});
  }, [url]);

  function handleDownload() {
    if (!dataUrl) {
      return;
    }

    const anchor = document.createElement('a');
    anchor.href = dataUrl;
    anchor.download = 'revampp-storefront-qr.png';
    anchor.click();
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <canvas ref={canvasRef} className="rounded-2xl border border-[#d4af37] bg-[#e5e4e2]/80 p-2 shadow-sm" />
      <button
        type="button"
        onClick={handleDownload}
        className="rounded-xl border border-[#d4af37] bg-[#e5e4e2]/80 px-4 py-2 text-sm font-bold text-[#333333] transition-colors hover:bg-[#e5e4e2]/80"
      >
        Download QR Code
      </button>
    </div>
  );
}
