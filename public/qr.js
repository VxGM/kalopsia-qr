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

  const INK = '#121212';
  const SPOT = '#c83122';
  const SPOT_DEEP = '#a51f1b';
  const PAPER = '#ebedef';
  const PAPER_SHEET = '#f3f5f6';

  let currentTheme = 'riso';
  let currentQr = null;

  function getDefaultUrl() {
    const origin = window.location.origin;
    if (origin && origin !== 'null' && !origin.startsWith('file:')) {
      return origin + '/';
    }
    return 'https://kalopsia.codidevs.com/';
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
      drawQrToCanvas(qrCanvas, currentQr, 440, INK, '#FFFFFF', 2);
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
    drawQrToCanvas(exportCanvas, currentQr, 1200, INK, '#FFFFFF', 4);
    exportCanvas.toBlob(function (blob) {
      if (blob) {
        triggerDownload(blob, 'kalopsia-qr-1200px.png');
        showStatus('QR PNG 1200×1200 descargado.');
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
      '<g fill="' + INK + '">' + rects.join('') + '</g>',
      '</svg>'
    ].join('');

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, 'kalopsia-qr.svg');
    showStatus('QR SVG vectorial descargado.');
  }

  function drawHalftone(ctx, width, height) {
    ctx.fillStyle = 'rgba(20, 20, 20, 0.07)';
    for (let y = 0; y < height; y += 7) {
      const shift = (y / 7) % 2 === 0 ? 0 : 3.5;
      for (let x = shift; x < width; x += 7) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
  }

  function drawPoster() {
    if (!currentQr) return;

    const width = 1080;
    const height = 1350;
    const isRiso = currentTheme === 'riso';
    const subtitle = (subtitleInput.value || 'EN VIVO · ESCANEA Y ESCUCHA').trim().toUpperCase();

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    // Papel
    ctx.fillStyle = isRiso ? PAPER : '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    if (isRiso) {
      drawHalftone(ctx, width, height);
    }

    // Marco de imprenta
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.strokeRect(44, 44, width - 88, height - 88);

    // Metadato superior
    ctx.textAlign = 'center';
    ctx.fillStyle = isRiso ? SPOT_DEEP : INK;
    ctx.font = '400 22px "Special Elite", "Courier New", monospace';
    ctx.fillText('MANTA · ECUADOR', width / 2, 108);

    // Cabecera con registro desplazado
    ctx.font = '400 170px "Staatliches", "Arial Narrow", sans-serif';
    if (isRiso) {
      ctx.fillStyle = SPOT;
      ctx.fillText('KALOPSIA', width / 2 + 7, 286);
    }
    ctx.fillStyle = INK;
    ctx.fillText('KALOPSIA', width / 2, 280);

    // Subtítulo del evento
    ctx.fillStyle = isRiso ? SPOT_DEEP : INK;
    ctx.font = '400 28px "Special Elite", "Courier New", monospace';
    ctx.fillText(subtitle, width / 2, 338);

    if (isRiso) {
      ctx.fillStyle = SPOT;
      ctx.fillRect(width / 2 - 90, 358, 180, 6);
    }

    // Caja blanca del QR
    const boxSize = 700;
    const boxX = (width - boxSize) / 2;
    const boxY = 404;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(boxX, boxY, boxSize, boxSize);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, boxSize, boxSize);

    const qrOffscreen = document.createElement('canvas');
    drawQrToCanvas(qrOffscreen, currentQr, 620, INK, '#FFFFFF', 2);
    ctx.drawImage(qrOffscreen, boxX + 40, boxY + 40, 620, 620);

    // Pie
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = '700 34px "Archivo", "Helvetica Neue", sans-serif';
    ctx.fillText('ESCANEA CON TU CÁMARA', width / 2, 1184);

    ctx.fillStyle = isRiso ? SPOT_DEEP : INK;
    ctx.font = '400 24px "Special Elite", "Courier New", monospace';
    ctx.fillText('SPOTIFY · INSTAGRAM (@kalopsia_lpm)', width / 2, 1238);

    canvas.toBlob(function (blob) {
      if (blob) {
        triggerDownload(blob, 'kalopsia-poster-' + currentTheme + '.png');
        showStatus('Póster ' + (isRiso ? 'risografía' : 'fotocopia') + ' (1080×1350) descargado.');
      }
    }, 'image/png');
  }

  function downloadPosterPng() {
    if (!currentQr) return;
    const ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    ready.then(function () {
      drawPoster();
    });
  }

  // Eventos
  urlInput.value = getDefaultUrl();
  urlInput.addEventListener('input', renderPreview);
  subtitleInput.addEventListener('input', renderPreview);

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentTheme = btn.getAttribute('data-theme') || 'riso';
      themeButtons.forEach(function (b) {
        const isActive = b === btn;
        b.classList.toggle('active', isActive);
        b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      qrCard.classList.toggle('theme-riso', currentTheme === 'riso');
      qrCard.classList.toggle('theme-copy', currentTheme === 'copy');
    });
  });

  btnDownloadPoster.addEventListener('click', downloadPosterPng);
  btnDownloadPng.addEventListener('click', downloadQrPng);
  btnDownloadSvg.addEventListener('click', downloadQrSvg);

  renderPreview();
})();
