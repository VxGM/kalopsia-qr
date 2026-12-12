(function () {
  'use strict';

  const urlInput = document.getElementById('qr-url');
  const subtitleInput = document.getElementById('qr-subtitle');
  const previewSubtitle = document.getElementById('preview-subtitle');
  const qrCanvas = document.getElementById('qr-canvas');
  const qrCard = document.getElementById('qr-card');
  const statusToast = document.getElementById('status-toast');
  const themeButtons = document.querySelectorAll('.theme-btn');

  const btnDownloadPoster = document.getElementById('btn-download-poster');
  const btnDownloadPng = document.getElementById('btn-download-png');
  const btnDownloadSvg = document.getElementById('btn-download-svg');

  let currentTheme = 'dark';
  let currentQr = null;

  function getDefaultUrl() {
    const origin = window.location.origin;
    if (origin && origin !== 'null' && !origin.startsWith('file:')) {
      return origin + '/';
    }
    return 'https://kalopsia.tudominio.com/';
  }

  function sanitizeUrl(raw) {
    const trimmed = (raw || '').trim();
    if (!trimmed) {
      return getDefaultUrl();
    }
    if (/^https?:\/\//i.test(trimmed)) {
      return trimmed;
    }
    return 'https://' + trimmed;
  }

  function showStatus(message) {
    statusToast.textContent = message;
    window.clearTimeout(showStatus._timer);
    showStatus._timer = window.setTimeout(function () {
      statusToast.textContent = '';
    }, 3200);
  }

  function buildQrMatrix(text) {
    // Type 0 = auto-detect version, 'H' = highest error correction (30%)
    const qr = window.qrcode(0, 'H');
    qr.addData(text);
    qr.make();
    return qr;
  }

  function drawQrToCanvas(canvas, qr, pixelSize, fgColor, bgColor, quietModules) {
    const count = qr.getModuleCount();
    const totalModules = count + quietModules * 2;
    const cellSize = Math.floor(pixelSize / totalModules);
    const actualSize = cellSize * totalModules;
    const offset = Math.floor((pixelSize - actualSize) / 2);

    canvas.width = pixelSize;
    canvas.height = pixelSize;

    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    ctx.fillStyle = fgColor;
    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(
            offset + (col + quietModules) * cellSize,
            offset + (row + quietModules) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }
  }

  function renderPreview() {
    const targetUrl = sanitizeUrl(urlInput.value);
    const subtitle = (subtitleInput.value || 'EN VIVO · ESCANEA Y ESCUCHA').trim().toUpperCase();
    previewSubtitle.textContent = subtitle;

    try {
      currentQr = buildQrMatrix(targetUrl);
      drawQrToCanvas(qrCanvas, currentQr, 440, '#070709', '#FFFFFF', 2);
    } catch (_err) {
      showStatus('La URL es demasiado larga para generar el QR.');
    }
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function downloadQrPng() {
    if (!currentQr) return;
    const exportCanvas = document.createElement('canvas');
    drawQrToCanvas(exportCanvas, currentQr, 1200, '#070709', '#FFFFFF', 4);
    exportCanvas.toBlob(function (blob) {
      if (blob) {
        triggerDownload(blob, 'kalopsia-qr-1200px.png');
        showStatus('QR PNG (1200×1200) descargado.');
      }
    }, 'image/png');
  }

  function downloadQrSvg() {
    if (!currentQr) return;
    const count = currentQr.getModuleCount();
    const quiet = 4;
    const total = count + quiet * 2;
    const rects = [];

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (currentQr.isDark(row, col)) {
          rects.push(
            '<rect x="' + (col + quiet) + '" y="' + (row + quiet) + '" width="1" height="1"/>'
          );
        }
      }
    }

    const svg = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">',
      '<rect width="100%" height="100%" fill="#FFFFFF"/>',
      '<g fill="#070709">' + rects.join('') + '</g>',
      '</svg>'
    ].join('');

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, 'kalopsia-qr.svg');
    showStatus('QR SVG vectorial descargado.');
  }

  function downloadPosterPng() {
    if (!currentQr) return;

    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    const isDark = currentTheme === 'dark';
    const subtitle = (subtitleInput.value || 'EN VIVO · ESCANEA Y ESCUCHA').trim().toUpperCase();

    // Background
    if (isDark) {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#13131b');
      grad.addColorStop(0.5, '#09090d');
      grad.addColorStop(1, '#070709');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Crimson stage spotlight glow
      const glow = ctx.createRadialGradient(width / 2, 180, 40, width / 2, 180, 620);
      glow.addColorStop(0, 'rgba(225, 29, 72, 0.34)');
      glow.addColorStop(0.6, 'rgba(225, 29, 72, 0.06)');
      glow.addColorStop(1, 'rgba(7, 7, 9, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
    }

    // Outer poster frame
    ctx.strokeStyle = isDark ? 'rgba(225, 29, 72, 0.55)' : '#070709';
    ctx.lineWidth = isDark ? 6 : 10;
    ctx.strokeRect(42, 42, width - 84, height - 84);

    // Band title
    ctx.textAlign = 'center';
    ctx.fillStyle = isDark ? '#F4F1EA' : '#070709';
    ctx.font = '800 116px "Syne", sans-serif';
    ctx.fillText('KALOPSIA', width / 2, 205);

    // Subtitle
    ctx.fillStyle = '#E11D48';
    ctx.font = '700 28px "Space Mono", monospace';
    ctx.fillText(subtitle, width / 2, 268);

    // White rounded container for QR
    const boxSize = 700;
    const boxX = (width - boxSize) / 2;
    const boxY = 335;
    const radius = 36;

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxSize, boxSize, radius);
    ctx.fill();

    if (!isDark) {
      ctx.strokeStyle = '#070709';
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // Draw high-res QR inside container
    const qrOffscreen = document.createElement('canvas');
    drawQrToCanvas(qrOffscreen, currentQr, 620, '#070709', '#FFFFFF', 2);
    ctx.drawImage(qrOffscreen, boxX + 40, boxY + 40, 620, 620);

    // Footer text
    ctx.fillStyle = isDark ? '#F4F1EA' : '#070709';
    ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ESCANEA CON TU CÁMARA', width / 2, 1135);

    ctx.fillStyle = isDark ? '#9E9AA8' : '#3F3D46';
    ctx.font = '700 26px "Space Mono", monospace';
    ctx.fillText('SPOTIFY  ·  INSTAGRAM (@kalopsia_lpm)', width / 2, 1198);

    canvas.toBlob(function (blob) {
      if (blob) {
        triggerDownload(blob, 'kalopsia-poster-qr-' + currentTheme + '.png');
        showStatus('Póster de evento (1080×1350 PNG) descargado.');
      }
    }, 'image/png');
  }

  // Event listeners
  urlInput.value = getDefaultUrl();
  urlInput.addEventListener('input', renderPreview);
  subtitleInput.addEventListener('input', renderPreview);

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentTheme = btn.getAttribute('data-theme') || 'dark';
      themeButtons.forEach(function (b) {
        b.classList.toggle('active', b === btn);
      });
      qrCard.classList.toggle('theme-dark', currentTheme === 'dark');
      qrCard.classList.toggle('theme-light', currentTheme === 'light');
    });
  });

  btnDownloadPoster.addEventListener('click', downloadPosterPng);
  btnDownloadPng.addEventListener('click', downloadQrPng);
  btnDownloadSvg.addEventListener('click', downloadQrSvg);

  renderPreview();
})();
