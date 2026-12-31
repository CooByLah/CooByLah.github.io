// Tab RGB gradient: teks berwarna gradasi untuk nama item, rank, MOTD, dan chat.
const RGB_FORMATS = {
  '&#ff3c3c': { color: h => '&#' + h, style: { bold: '&l', italic: '&o', underlined: '&n', strikethrough: '&m' } },
  '<#ff3c3c>': { color: h => '<#' + h + '>', style: { bold: '&l', italic: '&o', underlined: '&n', strikethrough: '&m' } },
  '{#ff3c3c}': { color: h => '{#' + h + '}', style: { bold: '&l', italic: '&o', underlined: '&n', strikethrough: '&m' } },
  '&x&f&f&3&c&3&c': { color: h => '&x' + [...h].map(c => '&' + c).join(''), style: { bold: '&l', italic: '&o', underlined: '&n', strikethrough: '&m' } },
  '§x§f§f§3§c§3§c': { color: h => '§x' + [...h].map(c => '§' + c).join(''), style: { bold: '§l', italic: '§o', underlined: '§n', strikethrough: '§m' } },
  '&0-&9, &a-&f (16 colors)': { legacy: true, color: c => '&' + c, style: { bold: '&l', italic: '&o', underlined: '&n', strikethrough: '&m' } },
  'MiniMessage <gradient>': { mini: true }
};
const RGB_PRESETS = {
  Fire: ['#ff3c3c', '#ffb020'], Ocean: ['#1f6fff', '#4ff0e0'], Aurora: ['#b46bff', '#5ff0e4', '#7dff8a'], Sunset: ['#ff5f8f', '#ff9a4a', '#ffe66d'],
  Frost: ['#ffffff', '#7ec8ff', '#3b7bff'], Toxic: ['#aaff00', '#00c46a'], Royal: ['#ffd700', '#ff8c00', '#ffd700'], Rainbow: ['#ff0000', '#ffaa00', '#ffff00', '#00ff5a', '#00c8ff', '#7a5cff', '#ff4fd8']
};

// kode &0-&9 / &a-&f yang warnanya paling dekat
function nearestCode(hex) {
  const a = hexRgb('#' + hex);
  const far = c => hexRgb(MC[c][1]).reduce((sum, v, i) => sum + (v - a[i]) ** 2, 0);
  return Object.keys(MC).reduce((best, c) => far(c) < far(best) ? c : best);
}
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function gradientAt(stops, t) {
  if (stops.length === 1) return stops[0].slice(1).toLowerCase();
  const pos = t * (stops.length - 1), i = Math.min(Math.floor(pos), stops.length - 2), f = pos - i;
  const a = hexRgb(stops[i]), b = hexRgb(stops[i + 1]);
  return a.map((c, n) => Math.round(c + (b[n] - c) * f).toString(16).padStart(2, '0')).join('');
}

function buildRgb(panel) {
  let stops = [...RGB_PRESETS.Fire];
  const text = el('input', { type: 'text', value: 'Flame Blade', maxLength: 200 });
  const format = el('select', {}, ...Object.keys(RGB_FORMATS).map(f => el('option', { value: f, textContent: f })));
  const step = el('input', { type: 'number', value: 1, min: 1, max: 20 });
  const checks = {};
  const styles = el('div', { className: 'rgb-styles' }, ...[['bold', 'Bold'], ['italic', 'Italic'], ['underlined', 'Underline'], ['strikethrough', 'Strikethrough']].map(([key, label]) => {
    checks[key] = el('input', { type: 'checkbox' });
    return el('label', { className: 'check' }, checks[key], el('span', { textContent: label }));
  }));
  const stopBox = el('div', { className: 'rgb-stops' });
  const canvas = el('canvas', { className: 'rgb-canvas' });
  const output = el('pre', { className: 'wrap' });
  const count = el('span');
  const copy = el('button', { type: 'button', className: 'btn primary', textContent: 'Copy' });

  const update = () => {
    const chars = [...text.value], size = Math.max(1, Math.round(Number(step.value)) || 1);
    const chosen = Object.keys(checks).filter(k => checks[k].checked);
    const painted = chars.filter(c => c !== ' ').length;
    // warna tiap potongan; spasi tidak diberi kode supaya hasilnya pendek
    let n = 0;
    const parts = chars.map(ch => {
      if (ch === ' ') return { ch };
      const group = Math.floor(n / size), groups = Math.ceil(painted / size);
      const hex = gradientAt(stops, groups > 1 ? group / (groups - 1) : 0);
      return { ch, hex, first: n++ % size === 0 };
    });
    const f = RGB_FORMATS[format.value];
    if (f.legacy) {
      let last = '';
      for (const p of parts) {
        if (!p.hex) continue;
        const code = nearestCode(p.hex);
        p.hex = MC[code][1].slice(1);
        if (p.first) { p.code = code; p.first = code !== last; last = code; }
      }
    }
    if (f.mini) {
      const open = chosen.map(k => '<' + k + '>').join('');
      output.textContent = open + '<gradient:' + stops.join(':') + '>' + text.value + '</gradient>';
    } else {
      const style = chosen.map(k => f.style[k]).join('');
      output.textContent = parts.map(p => p.hex && p.first ? f.color(p.code || p.hex) + style + p.ch : p.ch).join('');
    }
    count.textContent = output.textContent.length + ' characters' + (output.textContent.length > 256 ? ' (too long for chat)' : '');
    drawPreview(parts, chosen);
  };

  // pratinjau dengan font Minecraft
  async function drawPreview(parts, chosen) {
    const font = await mcFont(), g = canvas.getContext('2d'), S = 4;
    const advance = ch => ch === ' ' ? 4 : (font && font[ch] ? font[ch].width + 1 : 7) + (chosen.includes('bold') ? 1 : 0);
    const width = parts.reduce((w, p) => w + advance(p.ch), 0) + 6;
    canvas.width = Math.max(width, 40) * S;
    canvas.height = 15 * S;
    canvas.style.width = Math.max(width, 40) * 3 + 'px';
    let x = 3;
    for (const p of parts) {
      const w = advance(p.ch), hex = p.hex || 'FFFFFF';
      const dark = '#' + [0, 2, 4].map(i => Math.floor(parseInt(hex.slice(i, i + 2), 16) / 4).toString(16).padStart(2, '0')).join('');
      for (const [d, color] of [[1, dark], [0, '#' + hex]]) {
        g.fillStyle = color;
        if (p.ch !== ' ') {
          if (font && font[p.ch]) {
            for (const [px, py] of font[p.ch].pixels) {
              const slant = chosen.includes('italic') ? (7 - py) / 4 : 0;
              g.fillRect(Math.round((x + d + px + slant) * S), (3 + d + py) * S, S, S);
              if (chosen.includes('bold')) g.fillRect(Math.round((x + d + px + 1 + slant) * S), (3 + d + py) * S, S, S);
            }
          } else {
            g.font = 8 * S + 'px monospace'; g.textBaseline = 'top';
            g.fillText(p.ch, (x + d) * S, (3 + d) * S);
          }
        }
        if (chosen.includes('underlined')) g.fillRect((x + d) * S, (11 + d) * S, w * S, S);
        if (chosen.includes('strikethrough')) g.fillRect((x + d) * S, (6 + d) * S, w * S, S);
      }
      x += w;
    }
  }

  const drawStops = () => {
    stopBox.replaceChildren(...stops.map((hex, i) => {
      const picker = el('input', { type: 'color', value: hex });
      const code = el('input', { type: 'text', value: hex, maxLength: 7, spellcheck: false });
      picker.addEventListener('input', () => { stops[i] = picker.value; code.value = picker.value; update(); });
      code.addEventListener('input', () => {
        const m = code.value.trim().match(/^#?([0-9a-f]{6})$/i);
        if (m) { stops[i] = picker.value = '#' + m[1].toLowerCase(); update(); }
      });
      const remove = el('button', { type: 'button', textContent: '×', title: 'Remove', disabled: stops.length <= 2 });
      remove.addEventListener('click', () => { stops.splice(i, 1); drawStops(); update(); });
      return el('div', { className: 'stop' }, picker, code, remove);
    }));
  };
  const setStops = next => { stops = [...next]; drawStops(); update(); };
  const button = (label, run) => { const b = el('button', { type: 'button', textContent: label }); b.addEventListener('click', run); return b; };
  const random = () => '#' + Math.floor(Math.random() * 0xffffff).toString(16).padStart(6, '0');
  const labeled = (label, input) => el('label', {}, el('span', { textContent: label }), input);

  copy.addEventListener('click', () => {
    navigator.clipboard.writeText(output.textContent);
    copy.textContent = 'Copied';
    setTimeout(() => { copy.textContent = 'Copy'; }, 1200);
  });

  panel.append(
    el('div', { className: 'card rgb-card' },
      el('div', { className: 'rgb-preview' }, canvas),
      el('div', { className: 'rgb-fields' }, labeled('Text', text), labeled('Output format', format), labeled('Letters per color', step)),
      styles,
      el('div', { className: 'eq-sets' }, ...Object.entries(RGB_PRESETS).map(([name, colors]) => button(name, () => setStops(colors)))),
      stopBox,
      el('div', { className: 'eq-sets' }, button('+ Add color', () => { if (stops.length < 10) setStops([...stops, random()]); }),
        button('Random', () => setStops(stops.map(random))), button('Reverse', () => setStops([...stops].reverse())))),
    el('div', { className: 'file' }, el('header', {}, count, copy), output));

  for (const input of [text, format, step, ...Object.values(checks)]) { input.addEventListener('input', update); input.addEventListener('change', update); }
  drawStops();
  update();
}
