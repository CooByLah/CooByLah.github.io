// Tooltip item seperti di game: font bitmap Minecraft + bingkai berwarna sesuai warna nama.
let fontPromise;
function mcFont() {
  if (!fontPromise) fontPromise = texture('font/ascii').then(tex => {
    if (!tex) return null;
    const cell = tex.w / 16, glyphs = {};
    for (let code = 33; code < 127; code++) {
      const pixels = [];
      let width = 0;
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
        if (tex.data[(((code >> 4) * cell + y) * tex.w + (code % 16) * cell + x) * 4 + 3] > 20) { pixels.push([x, y]); width = Math.max(width, x + 1); }
      }
      glyphs[String.fromCharCode(code)] = { pixels, width };
    }
    return glyphs;
  });
  return fontPromise;
}

let tooltipRun = 0;
async function drawTooltip(canvas, fallback, rawLines) {
  const run = ++tooltipRun, font = await mcFont();
  if (run !== tooltipRun) return;
  canvas.hidden = !font;
  fallback.hidden = !!font;
  if (!font) return;
  const rows = rawLines.map(line => parseColor(line));
  const empty = parts => !parts.map(p => p.text).join('').trim();
  while (rows.length && empty(rows[rows.length - 1])) rows.pop();
  if (!rows.length) return;

  const g = canvas.getContext('2d');
  const advance = (ch, bold) => (ch === ' ' ? 4 : font[ch] ? font[ch].width + 1 : 7) + (bold && ch !== ' ' ? 1 : 0);
  const widthOf = parts => parts.reduce((n, p) => n + [...p.text].reduce((w, ch) => w + advance(ch, p.bold), 0), 0);
  const pad = 8, width = Math.max(120, ...rows.map(widthOf)) + pad * 2;
  const height = rows.length * 10 + (rows.length > 1 ? 2 : 0) + pad * 2 - 2;
  const S = 3;
  canvas.width = width * S;
  canvas.height = height * S;
  canvas.style.width = width * 2 + 'px';
  const rect = (x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x * S, y * S, w * S, h * S); };

  // latar dan bingkai
  const first = rows[0].find(p => p.text.trim());
  const accent = first && first.hex && first.hex.toLowerCase() !== '#ffffff' ? first.hex : '#55ff55';
  const bg = '#1d2339';
  rect(1, 0, width - 2, height, bg);
  rect(0, 1, width, height - 2, bg);
  rect(4, 2, width - 8, 1, accent); rect(4, height - 3, width - 8, 1, accent);
  rect(2, 4, 1, height - 8, accent); rect(width - 3, 4, 1, height - 8, accent);
  for (const [cx, cy, dx, dy] of [[2, 2, 1, 1], [width - 3, 2, -1, 1], [2, height - 3, 1, -1], [width - 3, height - 3, -1, -1]]) {
    rect(cx, cy, 1, 1, accent); rect(cx + dx, cy + dy, 1, 1, accent);
    rect(cx + dx * 2, cy, 1, 1, accent); rect(cx, cy + dy * 2, 1, 1, accent);
  }

  const shade = hex => '#' + [1, 3, 5].map(i => Math.floor(parseInt(hex.slice(i, i + 2), 16) / 4).toString(16).padStart(2, '0')).join('');
  const glyph = (ch, x, y, color, italic) => {
    g.fillStyle = color;
    if (font[ch]) {
      for (const [px, py] of font[ch].pixels) g.fillRect(Math.round((x + px + (italic ? (7 - py) / 4 : 0)) * S), (y + py) * S, S, S);
    } else {
      g.font = 8 * S + 'px monospace';
      g.textBaseline = 'top';
      g.fillText(ch, x * S, y * S);
    }
  };
  let y = pad - 1;
  rows.forEach((parts, row) => {
    let x = pad;
    for (const p of parts) {
      const color = /^#[0-9a-f]{6}$/i.test(p.hex || '') ? p.hex : '#ffffff';
      for (const ch of p.text) {
        const w = advance(ch, p.bold);
        for (const [dx, c] of [[1, shade(color)], [0, color]]) {
          if (ch !== ' ') { glyph(ch, x + dx, y + dx, c, p.italic); if (p.bold) glyph(ch, x + dx + 1, y + dx, c, p.italic); }
          if (p.underlined) rect(x + dx, y + 8 + dx, w, 1, c);
          if (p.strikethrough) rect(x + dx, y + 3 + dx, w, 1, c);
        }
        x += w;
      }
    }
    y += row === 0 ? 12 : 10;
  });
}
