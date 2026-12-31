// Latar: pemandangan bergaya blok yang berganti suasana (semua digambar sendiri di canvas)
(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // sky: atas, tengah, bawah | hills: [isi, pucuk] belakang -> depan | orb: [warna, x, y] | part: partikel
  const SCENES = {
    night:  { sky: ['#070b1a', '#0e1c36', '#1c3f5c'], hills: [['#16304a', '#1f4263'], ['#11283a', '#1d5045'], ['#0c1b26', '#2b7a4b']], orb: ['#dcecff', .84, .16], stars: 1, cloud: 'rgba(120,150,200,.10)', part: 'firefly' },
    sunset: { sky: ['#1b1440', '#6b2f66', '#d2704a'], hills: [['#4a2450', '#6d3560'], ['#321a3c', '#54304a'], ['#1c1026', '#7a4a3a']], orb: ['#ffd27a', .76, .52], stars: .25, cloud: 'rgba(255,170,130,.20)', part: 'firefly', birds: true },
    dawn:   { sky: ['#152447', '#3d5d8f', '#c99a86'], hills: [['#2d4a6b', '#44698a'], ['#1f3a50', '#2f6a58'], ['#132836', '#3f8a55']], orb: ['#fff0b8', .72, .36], stars: .2, cloud: 'rgba(255,220,210,.18)', part: 'pollen', birds: true },
    rain:   { sky: ['#0b1017', '#1a2530', '#33424f'], hills: [['#1d2b36', '#2b3d4a'], ['#152129', '#26403c'], ['#0d161c', '#2d5a42']], stars: 0, cloud: 'rgba(90,110,130,.35)', part: 'rain' },
    snow:   { sky: ['#0c1430', '#22365c', '#5a7699'], hills: [['#3a5575', '#c9dcef'], ['#2b415c', '#dbe9f8'], ['#1a2a3e', '#eef6ff']], orb: ['#eef6ff', .82, .15], stars: .6, cloud: 'rgba(190,210,240,.14)', part: 'snow' },
    cherry: { sky: ['#221a3f', '#5a3a6e', '#c4789a'], hills: [['#4b3560', '#d98cb3'], ['#35264a', '#e6a2c4'], ['#1f1730', '#4f9a5c']], orb: ['#ffe6f2', .8, .18], stars: .3, cloud: 'rgba(255,190,220,.18)', part: 'petal', birds: true },
    desert: { sky: ['#101c3c', '#3a4a70', '#b98a58'], hills: [['#6a5238', '#8a6c46'], ['#4d3b2a', '#a5814f'], ['#2e241b', '#c29a5c']], orb: ['#ffedb5', .76, .2], stars: .35, cloud: 'rgba(240,210,160,.12)', part: 'sand', bare: true },
    nether: { sky: ['#160305', '#3a0c0c', '#7a2410'], hills: [['#3c1212', '#5a1c1a'], ['#2a0c0e', '#73231c'], ['#170608', '#a63a1a']], stars: 0, cloud: 'rgba(120,30,20,.22)', part: 'ember', bare: true },
    end:    { sky: ['#05030d', '#120a24', '#271844'], hills: [['#3b3450', '#c9c49a'], ['#2a2440', '#ded9ac'], ['#1a1630', '#ece7b8']], stars: 1.3, cloud: 'rgba(150,90,220,.10)', part: 'mote', bare: true }
  };
  const ORDER = Object.keys(SCENES);
  const BY_TRACK = { 'Night Village': 'night', 'Morning Meadow': 'dawn', 'Rainy Cave': 'rain', 'Snow Peak': 'snow', 'Campfire': 'sunset', 'Ocean Drift': 'night',
    'Cherry Blossom': 'cherry', 'Desert Caravan': 'desert', 'Village Festival': 'sunset', 'Nether Glow': 'nether', 'End Void': 'end' };
  // warna aksen seluruh halaman mengikuti suasana
  const ACCENT = { night: '#6fd3ea', sunset: '#ffb866', dawn: '#ffd98a', rain: '#9ccdf0', snow: '#b5e0ff', cherry: '#ffb0d3', desert: '#f5c978', nether: '#ff9a5c', end: '#cfa8ff' };
  const P = 70, DEPTH = [.12, .3, .6, 1]; // tepi cadangan dan kedalaman tiap lapis
  let aimX = 0, panX = 0, panY = 0;
  if (!still && matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => { aimX = (.5 - e.clientX / innerWidth) * 2; });
  const HOLD = 30000, FADE = 3500; // ganti suasana tiap 30 detik

  let w, h, stars, lands = {}, clouds, parts = {}, sheep, ground, shoot = null;
  let current = 'night', previous = null, fadeStart = 0, changedAt = 0;

  // angka acak tetap, supaya bentuk bukit tidak berubah tiap dimuat
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const rand = (a, b) => a + Math.random() * (b - a);

  function land(name) {
    if (lands[name]) return lands[name];
    const scene = SCENES[name], sheets = [];
    let g;
    const sheet = () => { const c = document.createElement('canvas'); c.width = w + P * 2; c.height = h; g = c.getContext('2d'); sheets.push(c); };
    sheet();
    seed = 7;
    if (scene.orb) {
      const [color, ox, oy] = scene.orb, m = Math.max(36, Math.min(84, w * 0.055)), mx = w * ox + P, my = h * oy;
      const glow = g.createRadialGradient(mx + m / 2, my + m / 2, m / 2, mx + m / 2, my + m / 2, m * 3.2);
      glow.addColorStop(0, color + '48'); glow.addColorStop(1, color + '00');
      g.fillStyle = glow; g.fillRect(mx - m * 3, my - m * 3, m * 7, m * 7);
      g.fillStyle = color; g.fillRect(mx, my, m, m);
      g.fillStyle = 'rgba(0,30,60,.12)';
      g.fillRect(mx + m * .15, my + m * .2, m * .22, m * .22);
      g.fillRect(mx + m * .55, my + m * .55, m * .3, m * .2);
    }
    [{ top: .76, amp: 4, size: 26, trees: 0 }, { top: .84, amp: 3, size: 22, trees: .07 }, { top: .92, amp: 2, size: 20, trees: .09 }].forEach((layer, n) => {
      const [fill, cap] = scene.hills[n];
      sheet();
      let level = 0, lastTree = -9;
      const tops = [], houses = [];
      for (let i = 0; i * layer.size < w + P * 2; i++) {
        if (rnd() < .45) level = Math.max(-layer.amp, Math.min(layer.amp, level + (rnd() < .5 ? -1 : 1)));
        const x = i * layer.size, y = Math.round((h * layer.top + level * layer.size * .9) / 2) * 2;
        tops[i] = y;
        if (n === 2) ground[i] = y;
        g.fillStyle = fill; g.fillRect(x, y, layer.size + 1, h - y);
        g.fillStyle = cap; g.fillRect(x, y, layer.size + 1, 6);
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x, y, layer.size + 1, 2);
        g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(x, y + 6, layer.size + 1, 3);
        // tekstur blok
        for (let yy = y + 9; yy < h; yy += layer.size) {
          const r = rnd();
          if (r < .3) { g.fillStyle = r < .16 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.035)'; g.fillRect(x, yy, layer.size, layer.size); }
        }
        // rumah dengan jendela menyala
        if (n === 1 && !scene.bare && i % 17 === 8) {
          lastTree = i + 3;
          houses.push([x, i]);
        }
        const tree = rnd() < layer.trees && i - lastTree > 3;
        if (tree && !scene.bare) {
          lastTree = i;
          const s = layer.size;
          g.fillStyle = '#3a2a1e'; g.fillRect(x + s * .25, y - s * 2, s * .5, s * 2);
          g.fillStyle = cap;
          g.fillRect(x - s, y - s * 3.4, s * 3, s * 1.5);
          g.fillRect(x - s * .5, y - s * 4.4, s * 2, s * 1.1);
          g.fillStyle = 'rgba(255,255,255,.13)'; g.fillRect(x - s * .5, y - s * 4.4, s * 2, 3); g.fillRect(x - s, y - s * 3.4, s * 3, 3);
          g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x + s, y - s * 3.4, s, s * 1.5); g.fillRect(x - s, y - s * 2.2, s * 3, s * .3);
        }
      }
      for (const [x, i] of houses) {
      const s = layer.size, top = Math.min(...tops.slice(i, i + 4)) - s * 2.2, tall = Math.max(...tops.slice(i, i + 4)) - top + 4;
      g.fillStyle = '#3b2c22'; g.fillRect(x, top, s * 4, tall);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x + s * 3, top, s, tall);
      g.fillStyle = '#5a3527'; for (let k = 0; k < 3; k++) g.fillRect(x - s * .5 + k * s * .75, top - (k + 1) * s * .6, s * 5 - k * s * 1.5, s * .62);
      g.fillStyle = 'rgba(255,196,92,.16)'; g.fillRect(x + s * .1, top + s * .2, s * 1.9, s * 1.7);
      g.fillStyle = '#ffd27a'; g.fillRect(x + s * .6, top + s * .65, s * .8, s * .8); g.fillRect(x + s * 2.3, top + s * .65, s * .6, s * .8);
      }
      // kabut supaya lapis belakang terasa jauh
      if (n < 2) {
        const mist = g.createLinearGradient(0, h * layer.top, 0, h);
        mist.addColorStop(0, scene.sky[2] + '00'); mist.addColorStop(1, scene.sky[2] + (n ? '66' : 'aa'));
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = mist; g.fillRect(0, 0, w + P * 2, h);
      }
    });
    return (lands[name] = sheets);
  }

  function particles(type) {
    if (parts[type]) return parts[type];
    const count = { rain: 160, snow: 130, petal: 45, sand: 90, ember: 70, mote: 60, pollen: 30, firefly: 18 }[type];
    return (parts[type] = Array.from({ length: count }, () => ({ x: rand(0, w), y: rand(0, h), v: rand(.6, 1.4), p: rand(0, 6.28) })));
  }

  function drawParticles(type, time, dt, alpha) {
    ctx.globalAlpha = alpha;
    for (const p of particles(type)) {
      const sway = Math.sin(time / 900 + p.p), blink = .3 + .65 * Math.abs(Math.sin(time / 700 + p.p));
      if (type === 'rain') { p.y += .75 * p.v * dt; p.x -= .12 * dt; ctx.fillStyle = 'rgba(160,200,255,.38)'; ctx.fillRect(p.x, p.y, 2, 12); }
      else if (type === 'snow') { p.y += .05 * p.v * dt; p.x += sway * .6; ctx.fillStyle = 'rgba(240,248,255,.75)'; ctx.fillRect(p.x, p.y, p.v > 1 ? 4 : 3, p.v > 1 ? 4 : 3); }
      else if (type === 'petal') { p.y += .045 * p.v * dt; p.x += (.03 * p.v) * dt + sway * .8; ctx.fillStyle = 'rgba(255,170,205,.8)'; ctx.fillRect(p.x, p.y, 5, sway > 0 ? 5 : 3); }
      else if (type === 'sand') { p.x += .22 * p.v * dt; p.y += sway * .3; ctx.fillStyle = 'rgba(230,195,130,.35)'; ctx.fillRect(p.x, h * .6 + p.y % (h * .4), 5, 2); }
      else if (type === 'ember') { p.y -= .05 * p.v * dt; p.x += sway * .5; ctx.fillStyle = 'rgba(255,' + Math.round(110 + 90 * blink) + ',40,' + blink + ')'; ctx.fillRect(p.x, p.y, 3, 3); }
      else if (type === 'mote') { p.y -= .012 * p.v * dt; p.x += sway * .3; ctx.fillStyle = 'rgba(200,140,255,' + blink + ')'; ctx.fillRect(p.x, p.y, 3, 3); }
      else {
        p.x += (type === 'pollen' ? .012 : .02) * p.v * dt; p.y += sway * .4;
        ctx.fillStyle = (type === 'pollen' ? 'rgba(255,240,180,' : 'rgba(190,255,150,') + blink + ')';
        ctx.fillRect(p.x, h * .68 + p.y % (h * .3), 3, 3);
      }
      if (p.y > h + 12) { p.y = -12; p.x = rand(0, w); }
      if (p.y < -12) p.y = h + 12;
      if (p.x > w + 12) p.x = -12;
      if (p.x < -12) p.x = w + 12;
    }
    ctx.globalAlpha = 1;
  }

  const buffer = document.createElement('canvas');
  function paintScene(g, name, time) {
    const scene = SCENES[name], sky = g.createLinearGradient(0, 0, 0, h);
    scene.sky.forEach((color, i) => sky.addColorStop([0, .55, 1][i], color));
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    for (let i = 0; i < stars.length && i < stars.length * scene.stars; i++) {
      const s = stars[i];
      g.fillStyle = 'rgba(255,255,255,' + (.35 + .45 * Math.abs(Math.sin(time / 1400 + s.p))) + ')';
      g.fillRect(s.x, s.y, s.s, s.s);
    }
    land(name).forEach((c, i) => g.drawImage(c, Math.round(-P + panX * DEPTH[i]), Math.round(panY * DEPTH[i])));
  }
  function drawSky(name, time, alpha) {
    if (alpha >= 1) return paintScene(ctx, name, time);
    if (buffer.width !== w || buffer.height !== h) { buffer.width = w; buffer.height = h; }
    paintScene(buffer.getContext('2d'), name, time);
    ctx.globalAlpha = alpha;
    ctx.drawImage(buffer, 0, 0);
    ctx.globalAlpha = 1;
  }

  function block(x, y, bw, bh, color) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), bw, bh); }

  function drawSheep(time, dt) {
    for (const s of sheep) {
      s.x += s.dir * .018 * dt;
      if (s.x > w + 40) s.x = -40;
      if (s.x < -40) s.x = w + 40;
      const y = (ground[Math.max(0, Math.min(ground.length - 1, Math.floor((s.x + 14 + P) / 20)))] || h * .92) - 22;
      const step = Math.floor(time / 260 + s.p) % 2 * 3, head = s.dir > 0 ? s.x + 26 : s.x - 8;
      block(s.x + 3, y + 14, 5, 8 - step, '#3b3630'); block(s.x + 21, y + 14, 5, 5 + step, '#3b3630');
      block(s.x, y, 30, 16, '#aeb6c2'); block(s.x + 3, y - 3, 22, 4, '#c2cad4');
      block(head, y - 2, 12, 12, '#6f665c'); block(head + (s.dir > 0 ? 7 : 2), y + 2, 3, 3, '#14110e');
    }
  }

  function setScene(name) {
    changedAt = performance.now();
    if (still || !SCENES[name] || name === current) return;
    previous = current; current = name; fadeStart = null;
    paintAccent();
  }
  const paintAccent = () => document.documentElement.style.setProperty('--accent', ACCENT[current]);
  paintAccent();
  window.addEventListener('scenenext', () => setScene(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]));
  window.addEventListener('musictrack', e => setScene(BY_TRACK[e.detail]));

  function build() {
    w = canvas.width = canvas.clientWidth || window.innerWidth;
    h = canvas.height = canvas.clientHeight || window.innerHeight;
    seed = 7;
    stars = Array.from({ length: Math.round(w * h / 8000) }, () => ({ x: rnd() * w, y: rnd() * h * 0.7, s: rnd() < 0.85 ? 2 : 3, p: rnd() * 6.28 }));
    lands = {}; parts = {}; ground = [];
    clouds = Array.from({ length: 5 }, (_, i) => ({ x: rand(0, w), y: h * (.08 + i * .09), size: rand(18, 30), v: rand(.006, .016) }));
    sheep = [{ x: w * .2, dir: 1, p: 0 }, { x: w * .7, dir: -1, p: 1 }];
  }

  let last = 0;
  function draw(time) {
    const dt = Math.min(100, time - last || 33);
    last = time;
    panX += (aimX * (P - 10) - panX) * .06;
    panY += (Math.min(1, scrollY / h) * h * .05 - panY) * .12;
    if (!still && time - changedAt > HOLD) setScene(ORDER[(ORDER.indexOf(current) + 1) % ORDER.length]);
    if (previous && fadeStart === null) fadeStart = time;
    const linear = previous ? Math.max(0, Math.min(1, (time - fadeStart) / FADE)) : 1;
    const mix = linear * linear * (3 - 2 * linear);
    if (previous && mix < 1) drawSky(previous, time, 1);
    drawSky(current, time, mix);
    if (linear >= 1) previous = null;
    const scene = SCENES[current];

    // seberapa tampak sesuatu selama pergantian suasana (0..1)
    const seen = test => (test(scene) ? mix : 0) + (previous && test(SCENES[previous]) ? 1 - mix : 0);
    for (const c of clouds) {
      c.x += c.v * dt;
      if (c.x > w + c.size * 6) c.x = -c.size * 6;
      for (const [name, alpha] of [[previous, 1 - mix], [current, mix]]) {
        if (!name) continue;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = SCENES[name].cloud;
        ctx.fillRect(c.x, c.y, c.size * 6, c.size);
        ctx.fillRect(c.x + c.size, c.y - c.size * .8, c.size * 3, c.size * .8);
        ctx.fillRect(c.x + c.size, c.y - c.size * .8, c.size * 3, 4);
        ctx.fillRect(c.x + c.size * 4, c.y, c.size * 2, 4);
      }
    }
    ctx.globalAlpha = 1;
    // bintang jatuh
    if (scene.stars >= .6) {
      if (!shoot && Math.random() < dt / 5000) shoot = { x: rand(w * .2, w), y: rand(0, h * .3), t: 0 };
      if (shoot) {
        shoot.t += dt; shoot.x -= .5 * dt; shoot.y += .22 * dt;
        for (let i = 0; i < 10; i++) block(shoot.x + i * 8, shoot.y - i * 3.5, 3, 3, 'rgba(255,255,255,' + (.9 - i * .09) * (1 - shoot.t / 900) + ')');
        if (shoot.t > 900) shoot = null;
      }
    } else if (mix >= 1) shoot = null;
    const birds = seen(x => x.birds), walkers = seen(x => !x.bare && x.part !== 'rain');
    if (birds > 0) {
      ctx.globalAlpha = birds;
      const x = (time * .04) % (w + 300) - 150, flap = Math.floor(time / 220) % 2 ? 3 : -3;
      [[0, 0], [-34, 18], [-60, -6]].forEach(([bx, by]) => {
        const px = x + bx, py = h * .2 + by + Math.sin(time / 800 + bx) * 6;
        block(px, py, 5, 3, '#14182a'); block(px - 6, py + flap, 6, 3, '#14182a'); block(px + 5, py + flap, 6, 3, '#14182a');
      });
    }
    ctx.globalAlpha = walkers;
    if (walkers > 0) { ctx.save(); ctx.translate(Math.round(panX), Math.round(panY)); drawSheep(time, dt); ctx.restore(); }
    ctx.globalAlpha = 1;
    if (previous) drawParticles(SCENES[previous].part, time, dt, 1 - mix);
    drawParticles(scene.part, time, dt, mix);
  }

  build();
  changedAt = performance.now();
  let drawn = 0;
  function loop(time) {
    if (time - drawn > 32) { drawn = time; draw(time); }
    requestAnimationFrame(loop);
  }
  draw(0);
  if (!still) requestAnimationFrame(loop);
  window.addEventListener('resize', () => {
    if (canvas.clientWidth === w && canvas.clientHeight === h) return;
    build();
    draw(performance.now());
  });
})();

// Percikan blok kecil saat diklik (hanya mouse, hormati reduced motion)
if (window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.addEventListener('pointerdown', e => {
    for (let i = 0; i < 8; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      const angle = (i / 8) * Math.PI * 2, far = 18 + Math.random() * 14;
      s.style.left = e.clientX + 'px';
      s.style.top = e.clientY + 'px';
      s.style.background = ['#5fd38a', '#9fe8ff', '#ffd34d'][i % 3];
      s.style.setProperty('--x', Math.cos(angle) * far + 'px');
      s.style.setProperty('--y', Math.sin(angle) * far + 'px');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 500);
    }
  });
}
