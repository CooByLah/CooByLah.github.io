// Parser warna: &a, &#RRGGBB, &x&R&R.., <#RRGGBB>, rgb(r,g,b), <gradient:..> dan tag MiniMessage
const MC = { 0:['black','#000000'], 1:['dark_blue','#0000aa'], 2:['dark_green','#00aa00'], 3:['dark_aqua','#00aaaa'], 4:['dark_red','#aa0000'], 5:['dark_purple','#aa00aa'],
  6:['gold','#ffaa00'], 7:['gray','#aaaaaa'], 8:['dark_gray','#555555'], 9:['blue','#5555ff'], a:['green','#55ff55'], b:['aqua','#55ffff'], c:['red','#ff5555'],
  d:['light_purple','#ff55ff'], e:['yellow','#ffff55'], f:['white','#ffffff'] };
const NAMED = Object.fromEntries(Object.entries(MC).map(([code, [name]]) => [name, code]));
const STYLES = { l: 'bold', o: 'italic', n: 'underlined', m: 'strikethrough', k: 'obfuscated' };
const TAGS = { bold: 'bold', b: 'bold', italic: 'italic', i: 'italic', em: 'italic', underlined: 'underlined', u: 'underlined', strikethrough: 'strikethrough', st: 'strikethrough', obfuscated: 'obfuscated', obf: 'obfuscated' };

const hex2 = n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
function toHex(value) {
  const v = String(value).trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  return NAMED[v] !== undefined ? MC[NAMED[v]][1] : null;
}
// samakan semua bentuk hex/rgb menjadi <#rrggbb>
function normalize(text) {
  return String(text)
    .replace(/§/g, '&')
    .replace(/&x((?:&[0-9a-f]){6})/gi, (m, h) => '<#' + h.replace(/&/g, '').toLowerCase() + '>')
    .replace(/&?\{?rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)\}?/gi, (m, r, g, b) => '<#' + hex2(r) + hex2(g) + hex2(b) + '>')
    .replace(/&#([0-9a-f]{6})/gi, (m, h) => '<#' + h.toLowerCase() + '>')
    .replace(/\{#([0-9a-f]{6})\}/gi, (m, h) => '<#' + h.toLowerCase() + '>');
}
function mix(stops, at) {
  if (stops.length === 1) return stops[0];
  const pos = at * (stops.length - 1), i = Math.min(Math.floor(pos), stops.length - 2), f = pos - i;
  const rgb = h => [1, 3, 5].map(n => parseInt(h.slice(n, n + 2), 16));
  const a = rgb(stops[i]), b = rgb(stops[i + 1]);
  return '#' + a.map((x, n) => hex2(x + (b[n] - x) * f)).join('');
}

/** Hasil: daftar potongan {text, code, hex, bold, italic, ...} */
function parseColor(text) {
  const src = normalize(text), chars = [];
  let style = {}, color = null, stack = [], grad = null;
  const paint = () => {
    if (!grad) return;
    const part = chars.slice(grad.from);
    part.forEach((c, i) => { c.hex = mix(grad.stops, part.length > 1 ? i / (part.length - 1) : 0); c.code = null; });
    grad = null;
  };
  const setColor = (code, hex) => { color = hex ? { code, hex } : null; };
  const re = /&([0-9a-fk-or])|<(\/?)([a-z_]+|#[0-9a-f]{6})((?::[#a-z0-9_.]+)*)>/gi;
  let last = 0, m;
  const push = s => { for (const ch of s) chars.push({ ch, code: color ? color.code : null, hex: color ? color.hex : null, ...style }); };
  while ((m = re.exec(src))) {
    const [all, legacy, close, rawName, args] = m;
    const name = (rawName || '').toLowerCase();
    const known = legacy || name.startsWith('#') || NAMED[name] !== undefined || TAGS[name] || name === 'gradient' || name === 'reset';
    if (!known) continue;
    push(src.slice(last, m.index));
    last = m.index + all.length;
    if (legacy) {
      const c = legacy.toLowerCase();
      if (MC[c]) { setColor(c, MC[c][1]); style = {}; }
      else if (STYLES[c]) style = { ...style, [STYLES[c]]: true };
      else { color = null; style = {}; }
    } else if (name === 'reset') { color = null; style = {}; stack = []; paint(); }
    else if (name === 'gradient') {
      if (close) paint();
      else { const stops = args.split(':').map(toHex).filter(Boolean); grad = { from: chars.length, stops: stops.length ? stops : ['#ffffff', '#555555'] }; }
    } else if (TAGS[name]) style = { ...style, [TAGS[name]]: !close };
    else if (close) color = stack.pop() || null;
    else { stack.push(color); const code = NAMED[name]; setColor(code !== undefined ? code : null, code !== undefined ? MC[code][1] : name); }
  }
  push(src.slice(last));
  paint();
  // gabungkan huruf yang gayanya sama
  const out = [];
  for (const c of chars) {
    const key = [c.code, c.hex, c.bold, c.italic, c.underlined, c.strikethrough, c.obfuscated].join();
    const prev = out[out.length - 1];
    if (prev && prev.key === key) prev.text += c.ch; else out.push({ ...c, key, text: c.ch });
  }
  return out;
}
const needsConvert = text => /<|&#|&x|rgb\(|\{#/i.test(text);

// MMOItems: hex ditulis sebagai &x&r&r&g&g&b&b (0-9, a-f)
function toLegacy(text) {
  if (!needsConvert(text)) return String(text);
  let out = '', prev = '';
  for (const s of parseColor(text)) {
    const color = s.code !== null ? '&' + s.code : s.hex ? '&x' + [...s.hex.slice(1).toLowerCase()].map(c => '&' + c).join('') : '';
    const format = Object.entries(STYLES).filter(([, name]) => s[name]).map(([c]) => '&' + c).join('');
    if (color + format !== prev) out += (color || (prev ? '&r' : '')) + format;
    prev = color + format;
    out += s.text;
  }
  return out;
}
// Nexo memakai MiniMessage: ubah kode & menjadi tag, gradient dibiarkan
function toMini(text) {
  return normalize(text).replace(/&([0-9a-fk-or])/gi, (m, c) => {
    const k = c.toLowerCase();
    return MC[k] ? '<' + MC[k][0] + '>' : STYLES[k] ? '<' + STYLES[k] + '>' : '<reset>';
  });
}
// MythicMobs: kode & tetap, hex menjadi <#rrggbb>
const toMythic = text => normalize(text);
// komponen teks untuk command vanilla (SNBT)
function toComponent(text) {
  const str = v => '"' + v.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  const parts = parseColor(text).map(s => {
    const out = ['text:' + str(s.text)];
    if (s.hex) out.push('color:' + str(s.code !== null ? MC[s.code][0] : s.hex));
    for (const name of Object.values(STYLES)) if (s[name]) out.push(name + ':true');
    return out;
  });
  if (!parts.length) return '{text:""}';
  if (parts.length === 1) return '{' + [...parts[0], ...(parts[0].includes('italic:true') ? [] : ['italic:false'])].join(',') + '}';
  return '{text:"",italic:false,extra:[' + parts.map(p => '{' + p.join(',') + '}').join(',') + ']}';
}
function mcLine(text) {
  const parts = parseColor(text);
  const line = document.createElement('div');
  if (!parts.map(p => p.text).join('').trim()) { line.className = 'gap'; return line; }
  for (const p of parts) {
    const span = document.createElement('span');
    span.textContent = p.text;
    span.style.color = p.hex || '#fff';
    if (p.bold) span.style.fontWeight = '700';
    if (p.italic) span.style.fontStyle = 'italic';
    span.style.textDecoration = [p.underlined && 'underline', p.strikethrough && 'line-through'].filter(Boolean).join(' ');
    line.appendChild(span);
  }
  return line;
}
if (typeof module !== 'undefined') module.exports = { parseColor, toLegacy, toMini, toMythic, toComponent };
