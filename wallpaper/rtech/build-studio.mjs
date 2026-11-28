import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const svgContent = fs.readFileSync(path.join(__dirname, 'rtech-wallpaper-4k.svg'), 'utf8');

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>rTech — 4K Vector &amp; UHD Wallpaper Studio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&display=swap" rel="stylesheet">
<style>
  :root {
    --bg: #000000;
    --panel: rgba(10, 10, 10, 0.90);
    --border: rgba(255, 255, 255, 0.16);
    --text: #e6e6e6;
    --muted: #808080;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: #000000;
    color: var(--text);
    font-family: 'DM Mono', ui-monospace, Consolas, monospace;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .toolbar {
    position: fixed;
    bottom: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 100;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 18px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-radius: 8px;
    backdrop-filter: blur(12px);
    box-shadow: 0 16px 48px rgba(0, 0, 0, 0.85);
    font-size: 12px;
  }
  .toolbar .title {
    color: var(--text);
    font-weight: 500;
    letter-spacing: 1px;
    margin-right: 4px;
  }
  .toolbar .sep {
    width: 1px;
    height: 20px;
    background: var(--border);
  }
  button {
    background: rgba(255, 255, 255, 0.05);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 5px;
    padding: 7px 13px;
    font-family: inherit;
    font-size: 11.5px;
    letter-spacing: 0.7px;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  button:hover {
    background: rgba(255, 255, 255, 0.14);
    border-color: #ffffff;
  }
  button.primary {
    background: #eaeaea;
    color: #050505;
    border-color: #ffffff;
    font-weight: 500;
  }
  button.primary:hover {
    background: #ffffff;
    box-shadow: 0 0 16px rgba(255, 255, 255, 0.35);
  }
  .stage {
    width: 100vw;
    height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
  }
  .stage svg {
    width: 100%;
    height: 100%;
    max-width: 100vw;
    max-height: 100vh;
    object-fit: contain;
    display: block;
  }
</style>
</head>
<body>
  <div class="stage" id="svgStage">
    ${svgContent.replace(/<\?xml.*?\?>\s*/s, '')}
  </div>

  <div class="toolbar" id="toolbar">
    <span class="title">rTech // PURE MONO 4K</span>
    <span class="sep"></span>
    <button onclick="setLineIntensity(0.55)">ULTRA SUBTLE LINES</button>
    <button onclick="setLineIntensity(1.0)">DEFAULT SUBTLE</button>
    <button onclick="setLineIntensity(1.45)">CRISP SCHEMATIC</button>
    <span class="sep"></span>
    <button class="primary" onclick="downloadPNG(3840, 2160)">DOWNLOAD 4K PNG (3840×2160)</button>
    <button onclick="downloadSVG()">DOWNLOAD VECTOR SVG</button>
  </div>

  <script>
    function setLineIntensity(mult) {
      const groups = [
        document.getElementById('hardware-hemisphere'),
        document.getElementById('software-pm-hemisphere'),
        document.getElementById('vertical-sync-buses'),
        document.getElementById('orbital-chronometer')
      ];
      groups.forEach(g => {
        if (g) g.style.opacity = String(Math.min(1, mult));
      });
    }

    function downloadSVG() {
      const svgEl = document.querySelector('#svgStage svg');
      const serializer = new XMLSerializer();
      const source = '<?xml version="1.0" encoding="UTF-8"?>\\n' + serializer.serializeToString(svgEl);
      const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'rtech-wallpaper-4k.svg';
      a.click();
      URL.revokeObjectURL(url);
    }

    async function renderToDataURL(w = 3840, h = 2160) {
      const svgEl = document.querySelector('#svgStage svg');
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svgEl);
      const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#000000';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = reject;
        img.src = url;
      });
    }

    async function downloadPNG(w = 3840, h = 2160) {
      const dataUrl = await renderToDataURL(w, h);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = \`rtech-wallpaper-\${w}x\${h}.png\`;
      a.click();
    }
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(__dirname, 'rtech-wallpaper-studio.html'), html, 'utf8');
console.log('Generated rtech-wallpaper-studio.html');
