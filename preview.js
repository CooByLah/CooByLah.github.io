// Gambar item dan mob. Semua digambar sendiri di canvas (bukan tekstur Mojang)
const TIERS = { WOODEN: ['#9c7a45', '#6b5130'], STONE: ['#9a9a9a', '#6c6c6c'], IRON: ['#e4e4e4', '#a9a9a9'], GOLDEN: ['#ffe45c', '#d3a520'],
  DIAMOND: ['#5ff0e4', '#23a79f'], NETHERITE: ['#6a5c63', '#3d3439'], LEATHER: ['#b5764a', '#7d4f30'], CHAINMAIL: ['#c3c7cc', '#7d838a'] };
const tierOf = m => TIERS[m.split('_')[0]] || TIERS.IRON;

function painter(canvas, w, h) {
  canvas.width = w; canvas.height = h;
  const g = canvas.getContext('2d');
  const r = (x, y, wd, ht, c) => { g.fillStyle = c; g.fillRect(x, y, wd, ht); };
  // garis diagonal pixel dari (x,y) naik ke kanan
  const diag = (x, y, n, c, t = 2) => { for (let i = 0; i < n; i++) r(x + i, y - i, t, t, c); };
  return { r, diag, g };
}

// ikon 16x16, digeser (ox, oy)
function drawItem(p, material, ox = 0, oy = 0) {
  const m = String(material || '').toUpperCase(), [c, d] = tierOf(m);
  const r = (x, y, w, h, col) => p.r(ox + x, oy + y, w, h, col);
  const diag = (x, y, n, col, t) => p.diag(ox + x, oy + y, n, col, t);
  const wood = '#8a5a2b', dark = '#5a3a1c';
  if (/SWORD/.test(m)) { diag(1, 13, 3, wood); diag(3, 10, 1, d); r(2, 8, 2, 2, d); r(6, 12, 2, 2, d); diag(5, 9, 8, c, 2); diag(6, 10, 7, d, 1); r(13, 1, 2, 2, c); }
  else if (/PICKAXE/.test(m)) { diag(2, 13, 9, wood); r(4, 2, 7, 2, c); r(10, 3, 3, 2, c); r(12, 5, 2, 7, c); r(2, 3, 3, 2, d); r(12, 11, 2, 3, d); }
  else if (/_AXE/.test(m)) { diag(2, 13, 10, wood); r(7, 1, 5, 3, c); r(6, 3, 5, 4, c); r(5, 4, 2, 3, c); r(12, 3, 2, 3, d); r(8, 7, 3, 2, d); }
  else if (/SHOVEL/.test(m)) { diag(2, 13, 9, wood); r(10, 2, 4, 5, c); r(9, 3, 1, 3, c); r(11, 1, 2, 1, d); r(13, 6, 1, 1, d); }
  else if (/HOE/.test(m)) { diag(2, 13, 10, wood); r(6, 2, 7, 2, c); r(6, 4, 2, 3, d); r(12, 3, 2, 2, c); }
  else if (/HELMET/.test(m)) { r(3, 3, 10, 3, c); r(2, 5, 12, 3, c); r(2, 8, 3, 4, c); r(11, 8, 3, 4, c); r(3, 3, 10, 1, d); r(2, 11, 3, 1, d); r(11, 11, 3, 1, d); }
  else if (/CHESTPLATE/.test(m)) { r(2, 2, 4, 3, c); r(10, 2, 4, 3, c); r(1, 4, 3, 3, c); r(12, 4, 3, 3, c); r(4, 4, 8, 10, c); r(4, 13, 8, 1, d); r(7, 4, 2, 9, d); }
  else if (/LEGGINGS/.test(m)) { r(4, 2, 8, 3, d); r(4, 5, 3, 9, c); r(9, 5, 3, 9, c); r(7, 5, 2, 2, c); }
  else if (/BOOTS/.test(m)) { r(3, 4, 3, 7, c); r(10, 4, 3, 7, c); r(2, 10, 4, 3, c); r(10, 10, 4, 3, c); r(2, 12, 4, 1, d); r(10, 12, 4, 1, d); }
  else if (/CROSSBOW/.test(m)) { diag(2, 13, 11, wood); r(3, 3, 8, 2, d); r(11, 3, 2, 10, d); r(4, 11, 3, 2, '#c9c9c9'); }
  else if (/BOW/.test(m)) { r(4, 1, 6, 2, wood); r(9, 2, 3, 3, wood); r(11, 4, 2, 6, wood); r(10, 10, 2, 2, wood); diag(1, 13, 10, '#d8d8d8', 1); r(9, 11, 2, 3, dark); }
  else if (/TRIDENT|SPEAR/.test(m)) { diag(1, 14, 10, '#1f7f78'); r(9, 1, 2, 5, '#4fd6c9'); r(13, 5, 2, 2, '#4fd6c9'); r(9, 5, 6, 2, '#4fd6c9'); r(12, 1, 3, 3, '#4fd6c9'); }
  else if (/MACE/.test(m)) { diag(2, 13, 8, wood); r(8, 2, 6, 6, '#8d93a1'); r(9, 1, 4, 8, '#8d93a1'); r(10, 3, 2, 2, '#c7ccd6'); r(9, 8, 4, 1, '#565b66'); }
  else if (/SHIELD/.test(m)) { r(3, 2, 10, 9, '#8a5a2b'); r(4, 11, 8, 2, '#8a5a2b'); r(6, 13, 4, 1, '#8a5a2b'); r(3, 2, 10, 1, '#c9c9c9'); r(7, 2, 2, 12, '#c9c9c9'); }
  else if (/ELYTRA/.test(m)) { r(2, 2, 5, 4, '#9a9ab4'); r(9, 2, 5, 4, '#9a9ab4'); r(2, 6, 4, 5, '#7b7b98'); r(10, 6, 4, 5, '#7b7b98'); r(2, 11, 2, 3, '#5c5c78'); r(12, 11, 2, 3, '#5c5c78'); }
  else if (/HEAD|SKULL/.test(m)) { r(3, 3, 10, 10, '#c99b74'); r(3, 3, 10, 3, '#5a3a1c'); r(5, 7, 2, 2, '#2b2b2b'); r(9, 7, 2, 2, '#2b2b2b'); r(6, 11, 4, 1, '#8a5a44'); }
  else if (/ROD|STICK/.test(m)) { diag(2, 13, 11, /BLAZE/.test(m) ? '#ffb52e' : wood); }
  else if (/FEATHER/.test(m)) { diag(2, 13, 11, '#e8e8e8'); diag(5, 8, 7, '#ffffff', 3); }
  else { r(3, 2, 10, 12, '#e9e2cc'); r(3, 2, 10, 1, '#b9b199'); r(5, 5, 6, 1, '#9a927c'); r(5, 8, 6, 1, '#9a927c'); r(5, 11, 4, 1, '#9a927c'); }
}

// atribut bawaan vanilla (Java Edition): [attack damage, attack speed]
function vanillaStats(material) {
  const m = String(material || '').toUpperCase(), tier = m.split('_')[0];
  const by = (kind, row) => m.endsWith('_' + kind) && row[tier];
  const found = by('SWORD', { WOODEN: [4, 1.6], STONE: [5, 1.6], IRON: [6, 1.6], GOLDEN: [4, 1.6], DIAMOND: [7, 1.6], NETHERITE: [8, 1.6] })
    || by('AXE', { WOODEN: [7, 0.8], STONE: [9, 0.8], IRON: [9, 0.9], GOLDEN: [7, 1], DIAMOND: [9, 1], NETHERITE: [10, 1] })
    || by('PICKAXE', { WOODEN: [2, 1.2], STONE: [3, 1.2], IRON: [4, 1.2], GOLDEN: [2, 1.2], DIAMOND: [5, 1.2], NETHERITE: [6, 1.2] })
    || by('SHOVEL', { WOODEN: [2.5, 1], STONE: [3.5, 1], IRON: [4.5, 1], GOLDEN: [2.5, 1], DIAMOND: [5.5, 1], NETHERITE: [6.5, 1] })
    || by('HOE', { WOODEN: [1, 1], STONE: [1, 2], IRON: [1, 3], GOLDEN: [1, 1], DIAMOND: [1, 4], NETHERITE: [1, 4] });
  if (found) return ['Attack Damage: ' + found[0], 'Attack Speed: ' + found[1]];
  if (m === 'MACE') return ['Attack Damage: 6', 'Attack Speed: 0.6'];
  if (m === 'TRIDENT') return ['Attack Damage: 9', 'Attack Speed: 1.1'];
  const armor = { HELMET: { LEATHER: 1, CHAINMAIL: 2, IRON: 2, GOLDEN: 2, DIAMOND: 3, NETHERITE: 3 }, CHESTPLATE: { LEATHER: 3, CHAINMAIL: 5, IRON: 6, GOLDEN: 5, DIAMOND: 8, NETHERITE: 8 },
    LEGGINGS: { LEATHER: 2, CHAINMAIL: 4, IRON: 5, GOLDEN: 3, DIAMOND: 6, NETHERITE: 6 }, BOOTS: { LEATHER: 1, CHAINMAIL: 1, IRON: 2, GOLDEN: 1, DIAMOND: 3, NETHERITE: 3 } };
  const points = (armor[m.split('_')[1]] || {})[tier];
  if (!points) return [];
  return ['Armor: ' + points, ...(tier === 'DIAMOND' ? ['Armor Toughness: 2'] : tier === 'NETHERITE' ? ['Armor Toughness: 3', 'Knockback Resistance: 1'] : [])];
}

// ---- mob: kanvas 40x44 ----
const LOOKS = {
  ZOMBIE: ['#5c9c4a', '#2f8f95', '#4a3d8f', '#111'], HUSK: ['#b7a070', '#8a7248', '#5f4d33', '#111'], DROWNED: ['#5aa79a', '#3d7d70', '#345a63', '#7ff'],
  SKELETON: ['#c9c9c9', '#b5b5b5', '#b5b5b5', '#222'], STRAY: ['#bcc9cc', '#6d8a94', '#6d8a94', '#222'], WITHER_SKELETON: ['#3a3a3e', '#2c2c30', '#2c2c30', '#888'],
  ENDERMAN: ['#141018', '#141018', '#141018', '#d96bff'], PIGLIN_BRUTE: ['#d99a76', '#3b2b25', '#5a3a26', '#111'], VINDICATOR: ['#9aa3a5', '#3f5560', '#2d3238', '#1d6'],
  EVOKER: ['#9aa3a5', '#3b3440', '#2a2530', '#c9f'], PILLAGER: ['#9aa3a5', '#5a3f36', '#33363c', '#111'], WARDEN: ['#0f3b45', '#12505c', '#0c2e36', '#5ff'],
  PLAYER: ['#c99b74', '#3b82c4', '#2f3b66', '#2b2b2b'], ARMOR_STAND: ['#b08a55', '#8a6a3f', '#8a6a3f', '#b08a55']
};
const THIN = ['SKELETON', 'STRAY', 'WITHER_SKELETON', 'ENDERMAN', 'ARMOR_STAND'];

function drawMob(canvas, type, equip) {
  const p = painter(canvas, 40, 44), r = p.r;
  const t = String(type || '').toUpperCase();
  const eyes = (x, y, c, gap = 4) => { r(x, y, 2, 1, c); r(x + gap, y, 2, 1, c); };
  r(8, 42, 24, 2, 'rgba(0,0,0,.35)');
  if (t === 'CREEPER') { r(14, 8, 12, 11, '#4caf50'); r(16, 12, 3, 3, '#111'); r(21, 12, 3, 3, '#111'); r(18, 15, 4, 4, '#111'); r(16, 19, 8, 15, '#3f9a45'); r(12, 34, 7, 8, '#4caf50'); r(21, 34, 7, 8, '#4caf50'); return; }
  if (t === 'SPIDER' || t === 'CAVE_SPIDER') {
    const body = t === 'SPIDER' ? '#3a2f2c' : '#1f4a52';
    for (let i = 0; i < 4; i++) { r(3 + i, 24 + i * 4, 12, 2, body); r(3 + i, 26 + i * 4, 2, 4, body); r(25 - i, 24 + i * 4, 12, 2, body); r(35 - i, 26 + i * 4, 2, 4, body); }
    r(12, 22, 16, 14, body); r(14, 30, 12, 10, body); eyes(16, 33, '#f33', 6); eyes(17, 35, '#f33', 4); return;
  }
  if (t === 'BLAZE') { r(14, 8, 12, 11, '#ffc93c'); eyes(16, 13, '#4a2500', 6); [[8, 18], [30, 20], [12, 27], [27, 29], [19, 24], [9, 33], [31, 34], [20, 34]].forEach(([x, y]) => r(x, y, 3, 8, '#ffa51f')); return; }
  if (t === 'GHAST') { r(8, 6, 24, 22, '#eeeeee'); eyes(12, 15, '#444', 14); r(18, 21, 4, 3, '#444'); for (let i = 0; i < 6; i++) r(9 + i * 4, 28, 3, 6 + (i * 5) % 8, '#dcdcdc'); return; }
  if (t === 'IRON_GOLEM') { r(15, 3, 10, 10, '#cfc6b8'); eyes(17, 7, '#a22'); r(19, 9, 2, 4, '#b3a999'); r(9, 13, 22, 13, '#d9d1c4'); r(14, 26, 12, 4, '#b3a999'); r(4, 13, 5, 24, '#cfc6b8'); r(31, 13, 5, 24, '#cfc6b8'); r(12, 30, 7, 12, '#cfc6b8'); r(21, 30, 7, 12, '#cfc6b8'); r(14, 17, 3, 6, '#5a8f3a'); return; }
  if (t === 'RAVAGER') { r(6, 14, 24, 18, '#5d5a56'); r(24, 18, 13, 14, '#76716b'); eyes(27, 22, '#2f8', 6); r(24, 12, 3, 8, '#3a3632'); r(34, 12, 3, 8, '#3a3632'); [8, 14, 22, 28].forEach(x => r(x, 32, 4, 10, '#4b4844')); return; }
  if (t === 'WOLF') { r(9, 24, 20, 10, '#cfcabe'); r(24, 16, 11, 11, '#ddd8cc'); r(25, 13, 3, 4, '#b9b3a5'); r(31, 13, 3, 4, '#b9b3a5'); eyes(27, 20, '#222', 5); r(32, 23, 5, 3, '#b9b3a5'); [10, 15, 22, 26].forEach(x => r(x, 34, 3, 8, '#bdb8ac')); r(4, 24, 6, 3, '#cfcabe'); return; }
  if (t === 'PHANTOM') { r(16, 18, 8, 10, '#4b5aa0'); r(17, 28, 6, 7, '#3b4a86'); eyes(17, 21, '#5f5', 4); r(3, 20, 13, 4, '#5566ab'); r(24, 20, 13, 4, '#5566ab'); r(3, 24, 6, 3, '#3b4a86'); r(31, 24, 6, 3, '#3b4a86'); return; }
  if (t === 'VEX') { r(16, 14, 9, 8, '#a8b8d8'); eyes(18, 17, '#234', 3); r(17, 22, 7, 9, '#8194bd'); r(18, 31, 5, 6, '#6c7fa8'); r(9, 19, 8, 6, '#d5e0f5'); r(24, 19, 8, 6, '#d5e0f5'); return; }

  const look = LOOKS[t];
  if (!look) { r(12, 14, 16, 16, '#6b7390'); r(17, 17, 6, 2, '#fff'); r(21, 19, 2, 4, '#fff'); r(19, 22, 2, 2, '#fff'); r(19, 26, 2, 2, '#fff'); return; }
  const [skin, shirt, legs, eye] = look, thin = THIN.includes(t), big = t === 'WARDEN';
  const aw = thin ? 2 : big ? 6 : 4, lw = thin ? 2 : 5, legTop = t === 'ENDERMAN' ? 24 : 28;
  const tint = slot => equip[slot] ? tierOf(equip[slot]) : null;
  r(15 - aw - (big ? 2 : 0), 14, aw, t === 'ENDERMAN' ? 24 : 15, skin); r(25 + (big ? 2 : 0), 14, aw, t === 'ENDERMAN' ? 24 : 15, skin);
  r(big ? 13 : 15, 14, big ? 14 : 10, legTop - 14, shirt);
  r(thin ? 17 : 15, legTop, lw, 42 - legTop, legs); r(thin ? 21 : 20, legTop, lw, 42 - legTop, legs);
  r(15, 4, 10, 10, skin); eyes(16, 8, eye, t === 'ENDERMAN' ? 6 : 5);
  if (t === 'PIGLIN_BRUTE') { r(12, 6, 3, 5, skin); r(25, 6, 3, 5, skin); r(18, 10, 4, 3, '#b9735a'); }
  if (/VINDICATOR|EVOKER|PILLAGER/.test(t)) r(19, 9, 2, 4, '#7d8688');
  if (big) { r(11, 1, 3, 7, '#7fe'); r(26, 1, 3, 7, '#7fe'); r(18, 19, 4, 4, '#5ff'); }
  const head = tint('HEAD'), chest = tint('CHEST'), leg = tint('LEGS'), feet = tint('FEET');
  if (head) { r(14, 2, 12, 4, head[0]); r(14, 6, 2, 6, head[0]); r(24, 6, 2, 6, head[0]); r(14, 5, 12, 1, head[1]); }
  if (chest) { r(14, 14, 12, 12, chest[0]); r(14, 25, 12, 1, chest[1]); r(15 - aw - 1, 14, aw + 1, 6, chest[0]); r(25, 14, aw + 1, 6, chest[0]); }
  if (leg) { r(15, 26, 10, 4, leg[1]); r(15, 30, 5, 8, leg[0]); r(20, 30, 5, 8, leg[0]); }
  if (feet) { r(14, 38, 6, 4, feet[0]); r(20, 38, 6, 4, feet[0]); }
  if (equip.HAND) drawItem(p, equip.HAND, 24, 17);
  if (equip.OFFHAND) drawItem(p, equip.OFFHAND, 0, 20);
}
