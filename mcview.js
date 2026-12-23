// Penampil 3D mob dan ikon item. Ukuran box mengikuti model vanilla.
// Tekstur dimuat saat halaman dibuka (aset milik Mojang Studios, tidak disimpan di situs ini).
const ASSETS = 'https://assets.mcasset.cloud/1.21.4/assets/minecraft/textures/';
const texCache = {};
function texture(path) {
  if (!texCache[path]) texCache[path] = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      resolve({ w: img.width, h: img.height, data: g.getImageData(0, 0, img.width, img.height).data });
    };
    img.onerror = () => resolve(null);
    img.src = ASSETS + path + '.png';
  });
  return texCache[path];
}

// box: uv = pojok tekstur, size = w h d, at = pojok terkecil (y ke atas, +z menghadap depan)
const box = (uv, size, at, o = {}) => ({ uv, size, at, ...o });
const humanoid = (o = {}) => {
  const arm = o.arm || 4, leg = o.leg || 4, lh = o.legLen || 12, forward = o.forward ? { rot: [-90, 0, 0] } : {};
  const slim = arm === 2;
  return [
    box([0, 0], [8, 8, 8], [-4, 24, -4]),
    box([32, 0], [8, 8, 8], [-4, 24, -4], { inflate: .5 }),
    box([16, 16], [8, 12, 4], [-4, 12, -2]),
    box([40, 16], [arm, 12, arm], [-4 - arm, 12, -arm / 2], { ...forward, pivot: [-5, 22, 0] }),
    box(o.ownLeft ? [32, 48] : [40, 16], [arm, 12, arm], [4, 12, -arm / 2], { ...forward, pivot: [5, 22, 0], mirror: !o.ownLeft }),
    box([0, 16], [leg, lh, leg], slim ? [-3, 0, -1] : [-4, 0, -2]),
    box(o.ownLeft ? [16, 48] : [0, 16], [leg, lh, leg], slim ? [1, 0, -1] : [0, 0, -2], { mirror: !o.ownLeft })
  ];
};
const illager = () => [
  box([0, 0], [8, 10, 8], [-4, 24, -4]), box([24, 0], [2, 4, 2], [-1, 23, 4]),
  box([16, 20], [8, 12, 6], [-4, 12, -3]), box([0, 38], [8, 18, 6], [-4, 6, -3], { inflate: .5 }),
  box([40, 46], [4, 12, 4], [-8, 12, -2]), box([40, 46], [4, 12, 4], [4, 12, -2], { mirror: true }),
  box([0, 22], [4, 12, 4], [-4, 0, -2]), box([0, 22], [4, 12, 4], [0, 0, -2], { mirror: true })
];
const spider = () => {
  const out = [box([32, 4], [8, 8, 8], [-4, 5, 3]), box([0, 0], [6, 6, 6], [-3, 6, -3]), box([0, 12], [10, 8, 12], [-5, 5, -15])];
  [[2, 45], [0.5, 15], [-1, -15], [-2.5, -45]].forEach(([z, yaw]) => {
    out.push(box([18, 0], [16, 2, 2], [-19, 8, z - 1], { pivot: [-3, 9, z], rot: [0, yaw, 33] }));
    out.push(box([18, 0], [16, 2, 2], [3, 8, z - 1], { pivot: [3, 9, z], rot: [0, -yaw, -33], mirror: true }));
  });
  return out;
};
const MODELS = {
  ZOMBIE: { tex: 'entity/zombie/zombie', parts: () => humanoid({ forward: true }) },
  HUSK: { tex: 'entity/zombie/husk', parts: () => humanoid({ forward: true }) },
  DROWNED: { tex: 'entity/zombie/drowned', parts: () => humanoid({ forward: true }) },
  SKELETON: { tex: 'entity/skeleton/skeleton', parts: () => humanoid({ arm: 2, leg: 2 }) },
  STRAY: { tex: 'entity/skeleton/stray', parts: () => humanoid({ arm: 2, leg: 2 }) },
  WITHER_SKELETON: { tex: 'entity/skeleton/wither_skeleton', scale: 1.2, parts: () => humanoid({ arm: 2, leg: 2 }) },
  PLAYER: { tex: 'entity/player/wide/steve', parts: () => humanoid({ ownLeft: true }) },
  PIGLIN_BRUTE: { tex: 'entity/piglin/piglin_brute', parts: () => [
    box([0, 0], [10, 8, 8], [-5, 24, -4]), box([31, 1], [4, 4, 1], [-2, 24, 4]),
    box([51, 6], [1, 5, 4], [-6, 25, -2], { pivot: [-5, 30, 0], rot: [0, 0, -30] }), box([39, 6], [1, 5, 4], [5, 25, -2], { pivot: [5, 30, 0], rot: [0, 0, 30] }),
    ...humanoid({ ownLeft: true }).slice(2)] },
  VINDICATOR: { tex: 'entity/illager/vindicator', parts: illager },
  EVOKER: { tex: 'entity/illager/evoker', parts: illager },
  PILLAGER: { tex: 'entity/illager/pillager', parts: illager },
  ENDERMAN: { tex: 'entity/enderman/enderman', eyes: 'entity/enderman/enderman_eyes', parts: () => [
    box([0, 0], [8, 8, 8], [-4, 42, -4]), box([32, 16], [8, 12, 4], [-4, 30, -2]),
    box([56, 0], [2, 30, 2], [-6, 12, -1]), box([56, 0], [2, 30, 2], [4, 12, -1], { mirror: true }),
    box([56, 0], [2, 30, 2], [-3, 0, -1]), box([56, 0], [2, 30, 2], [1, 0, -1], { mirror: true })] },
  CREEPER: { tex: 'entity/creeper/creeper', parts: () => [
    box([0, 0], [8, 8, 8], [-4, 18, -4]), box([16, 16], [8, 12, 4], [-4, 6, -2]),
    box([0, 16], [4, 6, 4], [-4, 0, 2]), box([0, 16], [4, 6, 4], [0, 0, 2]), box([0, 16], [4, 6, 4], [-4, 0, -6]), box([0, 16], [4, 6, 4], [0, 0, -6])] },
  SPIDER: { tex: 'entity/spider/spider', eyes: 'entity/spider_eyes', parts: spider },
  CAVE_SPIDER: { tex: 'entity/spider/cave_spider', eyes: 'entity/spider_eyes', scale: .7, parts: spider },
  BLAZE: { tex: 'entity/blaze', parts: () => {
    const out = [box([0, 0], [8, 8, 8], [-4, 22, -4])];
    [[9, 19, 0], [7, 11, 45], [5, 3, 20]].forEach(([radius, y, start]) => {
      for (let i = 0; i < 4; i++) { const a = (start + i * 90) * Math.PI / 180; out.push(box([0, 16], [2, 8, 2], [Math.cos(a) * radius - 1, y + (i % 2) * 2 - 1, Math.sin(a) * radius - 1])); }
    });
    return out; } },
  GHAST: { tex: 'entity/ghast/ghast', parts: () => {
    const out = [box([0, 0], [16, 16, 16], [-8, 12, -8])];
    [8, 11, 9, 12, 10, 13, 9, 11, 10].forEach((len, i) => out.push(box([0, 0], [2, len, 2], [-6 + (i % 3) * 5, 12 - len, -6 + Math.floor(i / 3) * 5])));
    return out; } },
  IRON_GOLEM: { tex: 'entity/iron_golem/iron_golem', parts: () => [
    box([0, 0], [8, 10, 8], [-4, 33, -2]), box([24, 0], [2, 4, 2], [-1, 32, 6]),
    box([0, 40], [18, 12, 11], [-9, 21, -6]), box([0, 70], [9, 5, 6], [-4.5, 16, -3], { inflate: .5 }),
    box([60, 21], [4, 30, 6], [-13, 3, -3]), box([60, 58], [4, 30, 6], [9, 3, -3]),
    box([37, 0], [6, 16, 5], [-7, 0, -3]), box([60, 0], [6, 16, 5], [1, 0, -3])] },
  WARDEN: { tex: 'entity/warden/warden', parts: () => [
    box([0, 32], [16, 16, 10], [-8, 34, -5]), box([0, 0], [18, 21, 11], [-9, 13, -6]),
    box([44, 50], [8, 28, 8], [-17, 6, -4]), box([0, 58], [8, 28, 8], [9, 6, -4]),
    box([76, 48], [6, 13, 6], [-9, 0, -3]), box([76, 76], [6, 13, 6], [3, 0, -3])] },
  RAVAGER: { tex: 'entity/illager/ravager', parts: () => [
    box([0, 55], [14, 16, 20], [-7, 20, -14]), box([0, 0], [16, 20, 16], [-8, 17, 6]),
    box([96, 0], [8, 20, 8], [-11, 0, 0]), box([96, 0], [8, 20, 8], [3, 0, 0], { mirror: true }),
    box([64, 0], [8, 20, 8], [-11, 0, -16]), box([64, 0], [8, 20, 8], [3, 0, -16], { mirror: true })] },
  WOLF: { tex: 'entity/wolf/wolf', parts: () => [
    box([0, 0], [6, 6, 4], [-3, 7, 7]), box([16, 14], [2, 2, 1], [-3, 13, 8]), box([16, 14], [2, 2, 1], [1, 13, 8]), box([0, 10], [3, 3, 4], [-1.5, 7, 11]),
    box([18, 14], [6, 9, 6], [-3, 4.5, -7.5], { pivot: [0, 9, -3], rot: [90, 0, 0] }), box([21, 0], [8, 6, 7], [-4, 6, -1.5], { pivot: [0, 9, 2], rot: [90, 0, 0] }),
    box([0, 18], [2, 8, 2], [-2.5, 0, -7]), box([0, 18], [2, 8, 2], [.5, 0, -7]), box([0, 18], [2, 8, 2], [-2.5, 0, 2]), box([0, 18], [2, 8, 2], [.5, 0, 2]),
    box([9, 18], [2, 8, 2], [-1, 3, -10], { pivot: [0, 11, -9], rot: [55, 0, 0] })] },
  PHANTOM: { tex: 'entity/phantom', parts: () => [
    box([0, 0], [7, 3, 5], [-3.5, 11, 4]), box([0, 8], [5, 3, 9], [-2.5, 12, -5]),
    box([23, 12], [6, 2, 9], [-8.5, 13, -5]), box([16, 24], [13, 1, 9], [-21.5, 14, -5]),
    box([23, 12], [6, 2, 9], [2.5, 13, -5], { mirror: true }), box([16, 24], [13, 1, 9], [8.5, 14, -5], { mirror: true })] },
  VEX: { tex: 'entity/illager/vex', parts: () => [
    box([0, 0], [5, 5, 5], [-2.5, 14, -2.5]), box([0, 10], [3, 4, 2], [-1.5, 10, -1]), box([0, 16], [3, 4, 2], [-1.5, 7, -1])] },
  ARMOR_STAND: { tex: 'entity/armorstand/wood', parts: () => [
    box([0, 0], [2, 7, 2], [-1, 24, -1]), box([0, 26], [12, 3, 3], [-6, 21, -1.5]), box([48, 16], [2, 7, 2], [-3, 14, -1]), box([8, 16], [2, 7, 2], [1, 14, -1]),
    box([0, 48], [8, 2, 2], [-4, 12, -1]), box([8, 0], [2, 11, 2], [-2.9, 1, -1]), box([40, 16], [2, 11, 2], [.9, 1, -1]), box([0, 32], [12, 1, 12], [-6, 0, -6])] }
};
const HUMAN_SHAPED = ['ZOMBIE', 'HUSK', 'DROWNED', 'SKELETON', 'STRAY', 'WITHER_SKELETON', 'PLAYER', 'PIGLIN_BRUTE', 'ARMOR_STAND'];
const ARMOR_TEX = { NETHERITE: 'netherite', DIAMOND: 'diamond', IRON: 'iron', GOLDEN: 'gold', CHAINMAIL: 'chainmail', LEATHER: 'leather' };

// ---- matematika ----
function turn(p, [rx, ry, rz]) {
  let [x, y, z] = p;
  const d = Math.PI / 180;
  if (rx) { const c = Math.cos(rx * d), s = Math.sin(rx * d); [y, z] = [y * c - z * s, y * s + z * c]; }
  if (rz) { const c = Math.cos(rz * d), s = Math.sin(rz * d); [x, y] = [x * c - y * s, x * s + y * c]; }
  if (ry) { const c = Math.cos(ry * d), s = Math.sin(ry * d); [x, z] = [x * c + z * s, -x * s + z * c]; }
  return [x, y, z];
}
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

// pecah tiap sisi box menjadi texel
function boxTexels(b, tex, out, tint) {
  const [w, h, d] = b.size, [u, v] = b.uv, k = b.inflate || 0;
  const [x0, y0, z0] = b.at.map(n => n - k), x1 = b.at[0] + w + k, y1 = b.at[1] + h + k, z1 = b.at[2] + d + k;
  // [normal, pojok kiri-atas, arah kolom, arah baris, u, v, kolom, baris, terang]
  const right = [[-1, 0, 0], [x0, y1, z0], [0, 0, z1 - z0], [0, y0 - y1, 0], u, v + d, d, h, .68];
  const left = [[1, 0, 0], [x1, y1, z1], [0, 0, z0 - z1], [0, y0 - y1, 0], u + d + w, v + d, d, h, .68];
  const faces = [
    [[0, 0, 1], [x0, y1, z1], [x1 - x0, 0, 0], [0, y0 - y1, 0], u + d, v + d, w, h, .88],
    [[0, 0, -1], [x1, y1, z0], [x0 - x1, 0, 0], [0, y0 - y1, 0], u + 2 * d + w, v + d, w, h, .75],
    right, left,
    [[0, 1, 0], [x0, y1, z0], [x1 - x0, 0, 0], [0, 0, z1 - z0], u + d, v, w, d, 1],
    [[0, -1, 0], [x0, y0, z1], [x1 - x0, 0, 0], [0, 0, z0 - z1], u + d + w, v, w, d, .55]
  ];
  if (b.mirror) { const r = right[4]; right[4] = left[4]; left[4] = r; }
  const place = p => b.rot ? add(turn(sub(p, b.pivot || b.at), b.rot), b.pivot || b.at) : p;
  for (const [normal, o, cu, cv, tu, tv, cols, rows, light] of faces) {
    const n = b.rot ? turn(normal, b.rot) : normal;
    const nc = Math.max(1, Math.round(cols)), nr = Math.max(1, Math.round(rows));
    for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) {
      const px = Math.floor(tu + (b.mirror ? nc - 1 - i : i)), py = Math.floor(tv + j);
      if (px >= tex.w || py >= tex.h) continue;
      const q = (py * tex.w + px) * 4;
      if (tex.data[q + 3] < 20) continue;
      const corner = (a, c) => place([0, 1, 2].map(t => o[t] + cu[t] * a / nc + cv[t] * c / nr));
      let rgb = [tex.data[q], tex.data[q + 1], tex.data[q + 2]];
      if (tint) rgb = rgb.map((c, t) => c * tint[t] / 255);
      out.push({ n, pts: [corner(i, j), corner(i + 1, j), corner(i + 1, j + 1), corner(i, j + 1)], rgb, light });
    }
  }
}

// item yang dipegang: lembaran 16x16 seperti di game
function itemTexels(tex, hand, out) {
  const unit = 0.9 * 16 / tex.w;
  for (let j = 0; j < tex.w; j++) for (let i = 0; i < tex.w; i++) {
    const q = (j * tex.w + i) * 4;
    if (tex.data[q + 3] < 20) continue;
    const at = (a, b) => [hand[0], hand[1] + (13 * tex.w / 16 - b) * unit, hand[2] + (a - 3 * tex.w / 16) * unit];
    out.push({ n: [1, 0, 0], both: true, pts: [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], rgb: [tex.data[q], tex.data[q + 1], tex.data[q + 2]], light: .95 });
  }
}

async function buildMob(type, equip) {
  const model = MODELS[type];
  if (!model) return null;
  const skin = await texture(model.tex);
  if (!skin) return null;
  const texels = [], parts = model.parts();
  parts.forEach(b => boxTexels(b, skin, texels));
  if (model.eyes) { const eyes = await texture(model.eyes); if (eyes) boxTexels({ ...parts[0], inflate: .03 }, eyes, texels); }

  if (HUMAN_SHAPED.includes(type)) {
    const forward = ['ZOMBIE', 'HUSK', 'DROWNED'].includes(type);
    const wear = async (slot, folder, boxes) => {
      const item = equip[slot];
      const mat = item && ARMOR_TEX[item.split('_')[0]];
      if (!mat) return;
      const tex = await texture('entity/equipment/' + folder + '/' + mat);
      if (tex) boxes.forEach(b => boxTexels(b, tex, texels, mat === 'leather' ? [160, 101, 64] : null));
    };
    const arm = forward ? { rot: [-90, 0, 0] } : {};
    await wear('HEAD', 'humanoid', [box([0, 0], [8, 8, 8], [-4, 24, -4], { inflate: 1 })]);
    await wear('CHEST', 'humanoid', [box([16, 16], [8, 12, 4], [-4, 12, -2], { inflate: 1.01 }),
      box([40, 16], [4, 12, 4], [-8, 12, -2], { inflate: 1, pivot: [-5, 22, 0], ...arm }), box([40, 16], [4, 12, 4], [4, 12, -2], { inflate: 1, mirror: true, pivot: [5, 22, 0], ...arm })]);
    await wear('LEGS', 'humanoid_leggings', [box([16, 16], [8, 12, 4], [-4, 12, -2], { inflate: .5 }), box([0, 16], [4, 12, 4], [-4, 0, -2], { inflate: .45 }), box([0, 16], [4, 12, 4], [0, 0, -2], { inflate: .45, mirror: true })]);
    await wear('FEET', 'humanoid', [box([0, 16], [4, 12, 4], [-4, 0, -2], { inflate: .9 }), box([0, 16], [4, 12, 4], [0, 0, -2], { inflate: .9, mirror: true })]);
  }
  for (const [slot, side] of [['HAND', -1], ['OFFHAND', 1]]) {
    if (!equip[slot]) continue;
    const name = equip[slot].toLowerCase();
    const tex = await texture('item/' + (name === 'crossbow' ? 'crossbow_standby' : name));
    if (!tex) continue;
    const thin = ['SKELETON', 'STRAY', 'WITHER_SKELETON'].includes(type);
    const x = side * (thin ? 5 : 6.2);
    const forward = ['ZOMBIE', 'HUSK', 'DROWNED'].includes(type);
    itemTexels(tex, HUMAN_SHAPED.includes(type) ? [x, forward ? 21 : 13, forward ? 10 : 2] : [side * 12, 14, 8], texels);
  }
  return { texels, scale: model.scale || 1 };
}

/** Gambar mob ke canvas; drag untuk memutar. Mengembalikan false kalau tekstur tidak bisa dimuat. */
const view = { yaw: -30, pitch: 12 };
async function showMob3D(canvas, type, equip) {
  const mob = await buildMob(String(type).toUpperCase(), equip);
  if (!mob) return false;
  const g = canvas.getContext('2d');
  // skala tetap walau diputar
  let top = 1, radius = 1;
  for (const t of mob.texels) for (const [x, y, z] of t.pts) { top = Math.max(top, y); radius = Math.max(radius, Math.hypot(x, z)); }
  const s = Math.min((canvas.height - 70) / top, (canvas.width - 30) / (2 * radius), 11) * Math.min(1.25, mob.scale);
  const draw = () => {
    const cy = Math.cos(view.yaw * Math.PI / 180), sy = Math.sin(view.yaw * Math.PI / 180);
    const cp = Math.cos(view.pitch * Math.PI / 180), sp = Math.sin(view.pitch * Math.PI / 180);
    const cam = ([x, y, z]) => { const rx = x * cy + z * sy, rz = -x * sy + z * cy; return [rx, y * cp - rz * sp, y * sp + rz * cp]; };
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = 'rgba(0,0,0,.28)';
    g.beginPath();
    g.ellipse(canvas.width / 2, canvas.height - 26, radius * s * .75, radius * s * .2, 0, 0, Math.PI * 2);
    g.fill();
    const list = [];
    for (const t of mob.texels) {
      if (!t.both && cam(t.n)[2] <= 0.001) continue;
      const pts = t.pts.map(cam);
      list.push({ pts, z: (pts[0][2] + pts[1][2] + pts[2][2] + pts[3][2]) / 4, t });
    }
    list.sort((a, b) => a.z - b.z);
    for (const { pts, t } of list) {
      g.fillStyle = g.strokeStyle = 'rgb(' + t.rgb.map(c => Math.round(c * t.light)).join(',') + ')';
      g.lineWidth = .7;
      g.beginPath();
      pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](canvas.width / 2 + x * s, canvas.height - 28 - y * s));
      g.closePath(); g.fill(); g.stroke();
    }
  };
  draw();
  let last = null;
  canvas.onpointerdown = e => { last = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => { if (last === null) return; view.yaw += (e.clientX - last) * 0.8; last = e.clientX; draw(); };
  canvas.onpointerup = canvas.onpointercancel = () => { last = null; };
  return true;
}
