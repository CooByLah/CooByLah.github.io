// Gambar blok isometrik di canvas, tanpa library.
// Sumbu: x ke kanan-bawah, y ke kiri-bawah, z ke atas. Blok = [x, y, z, warna]
const Voxel = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const css = (c, k) => 'rgb(' + c.map(v => Math.max(0, Math.min(255, Math.round(v * k)))).join() + ')';

  /** Kumpulan blok; blok yang ditulis belakangan menimpa yang lama. */
  function model(build) {
    const map = new Map();
    const put = (x, y, z, c) => map.set(x + ',' + y + ',' + z, [x, y, z, c]);
    const box = (x, y, z, w, d, h, c) => {
      for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) for (let k = 0; k < h; k++) put(x + i, y + j, z + k, typeof c === 'function' ? c(x + i, y + j, z + k) : c);
    };
    build(box, put);
    const has = (x, y, z) => map.has(x + ',' + y + ',' + z);
    // buang blok yang ketiga sisinya tertutup
    return [...map.values()].filter(([x, y, z]) => !(has(x + 1, y, z) && has(x, y + 1, z) && has(x, y, z + 1)));
  }

  function bounds(list) {
    const xs = list.map(v => v[0] - v[1]), ys = list.map(v => (v[0] + v[1]) / 2 - v[2] * 1.12);
    return { x0: Math.min(...xs) - 1, x1: Math.max(...xs) + 1, y0: Math.min(...ys) - 1.12, y1: Math.max(...ys) + 1 };
  }

  function cube(g, sx, sy, s, color, size) {
    const a = s * size, h = a * 1.12, e = .35;
    sy += (s - a) / 2;
    const face = (k, pts) => {
      g.fillStyle = css(color, k);
      g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(sx + x, sy + y) : g.moveTo(sx + x, sy + y));
      g.fill();
    };
    face(1.1, [[0, -h - e], [a + e, -h + a / 2], [0, -h + a + e], [-a - e, -h + a / 2]]);
    face(.94, [[-a - e, -h + a / 2], [0, -h + a], [0, a + e], [-a - e, a / 2 + e]]);
    face(.74, [[a + e, -h + a / 2], [0, -h + a], [0, a + e], [a + e, a / 2 + e]]);
  }

  function fit(canvas) {
    const r = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(canvas.clientWidth * r);
    canvas.height = Math.round(canvas.clientHeight * r);
    return canvas.getContext('2d');
  }

  /** Gambar yang tersusun dari blok jatuh saat pertama terlihat, lalu berombak saat disentuh. */
  function picture(canvas, list) {
    const items = list.map(v => ({ v, c: rgb(v[3]) })).sort((a, b) => (a.v[0] + a.v[1] + a.v[2]) - (b.v[0] + b.v[1] + b.v[2]));
    const b = bounds(list);
    let begin = still ? -1e9 : null, wave = -1e9, queued = false;
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    function draw(now) {
      queued = false;
      const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
      if (!W || begin === null) return;
      if (begin === 0) begin = now;
      g.clearRect(0, 0, W, H);
      const s = Math.min(W * .84 / (b.x1 - b.x0), H * .8 / (b.y1 - b.y0));
      const ox = W / 2 - (b.x0 + b.x1) / 2 * s, oy = H / 2 - (b.y0 + b.y1) / 2 * s;
      for (const { v, c } of items) {
        const wait = (v[2] + 1) * 70 + (v[0] + v[1]) * 18, t = Math.max(0, Math.min(1, (now - begin - wait) / 420));
        if (t <= 0) continue;
        const ring = (now - wave - (v[0] + v[1]) * 28) / 420;
        const up = (1 - t) ** 3 * 9 + (ring > 0 && ring < 1 ? Math.sin(ring * Math.PI) * .7 : 0);
        cube(g, ox + (v[0] - v[1]) * s, oy + ((v[0] + v[1]) / 2 - (v[2] + up) * 1.12) * s, s, c, 1);
      }
      if (now - begin < 2200 || now - wave < 1400) ask();
    }
    new ResizeObserver(() => { fit(canvas); ask(); }).observe(canvas);
    const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting && begin === null) { begin = 0; seen.disconnect(); ask(); } }, { threshold: .25 });
    seen.observe(canvas);
    canvas.parentElement.addEventListener('pointerenter', () => { if (!still && begin > 0 && performance.now() - wave > 1300) { wave = performance.now(); ask(); } });
  }

  /** Blok yang sama berpindah dari satu bentuk ke bentuk lain. */
  function morph(canvas, scenes) {
    // semua bentuk digeser ke titik tengah yang sama
    const sets = scenes.map(list => {
      const b = bounds(list), mx = (b.x0 + b.x1) / 2, my = (b.y0 + b.y1) / 2;
      const order = [...list].sort((p, q) => p[2] - q[2] || p[0] - q[0] || p[1] - q[1]);
      return { list: order.map(v => ({ x: v[0], y: v[1], z: v[2], c: rgb(v[3]), mx, my })), w: b.x1 - b.x0, h: b.y1 - b.y0 };
    });
    const total = Math.max(...sets.map(s => s.list.length));
    const spanW = Math.max(...sets.map(s => s.w)), spanH = Math.max(...sets.map(s => s.h));
    // bentuk dengan blok lebih sedikit: sisanya mengecil di blok pasangannya
    const at = (n, i) => {
      const l = sets[n].list, v = l[Math.floor(i * l.length / total)];
      const extra = i > 0 && Math.floor((i - 1) * l.length / total) === Math.floor(i * l.length / total);
      return { ...v, size: extra ? 0 : 1 };
    };
    const targets = sets.map((_, n) => Array.from({ length: total }, (_, i) => at(n, i)));
    const TIME = 1500, SPREAD = 700;
    let from = 0, to = 0, start = -1e9, mouse = null, lift = 0, visible = true, queued = false;

    function draw(now) {
      queued = false;
      const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
      if (!W) return;
      g.clearRect(0, 0, W, H);
      const s = Math.min(W * .97 / spanW, H * .9 / spanH), past = now - start, moving = past < TIME + SPREAD;
      const wanted = mouse ? 1 : 0;
      lift += (wanted - lift) * .16;
      const list = [];
      for (let i = 0; i < total; i++) {
        const a = targets[from][i], b = targets[to][i];
        const raw = Math.max(0, Math.min(1, (past - (i % 37) / 37 * SPREAD) / TIME));
        const t = raw < .5 ? 4 * raw ** 3 : 1 - (-2 * raw + 2) ** 3 / 2;
        const mix = k => a[k] + (b[k] - a[k]) * t, size = mix('size');
        if (size < .03) continue;
        const x = mix('x'), y = mix('y'), z = mix('z') + (from === to ? 0 : Math.sin(t * Math.PI) * (2 + i % 5));
        list.push({ d: x + y + z, sx: W / 2 + (x - y - mix('mx')) * s, sy: H / 2 + ((x + y) / 2 - z * 1.12 - mix('my')) * s, c: t <= 0 ? a.c : t >= 1 ? b.c : a.c.map((v, n) => v + (b.c[n] - v) * t), size });
      }
      list.sort((p, q) => p.d - q.d);
      for (const v of list) {
        let up = 0;
        if (mouse && lift > .01) {
          const far = Math.hypot(v.sx - mouse[0], v.sy - mouse[1]) / s;
          if (far < 3.2) up = (1 - far / 3.2) * s * .9 * lift;
        }
        cube(g, v.sx, v.sy - up, s, v.c, v.size);
      }
      if (moving || (mouse && lift < .98)) ask();
    }
    const ask = () => { if (!queued && visible) { queued = true; requestAnimationFrame(draw); } };
    canvas.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || still) return;
      const r = canvas.getBoundingClientRect(), k = canvas.width / r.width;
      mouse = [(e.clientX - r.left) * k, (e.clientY - r.top) * k];
      ask();
    });
    canvas.addEventListener('pointerleave', () => { mouse = null; lift = 0; ask(); });
    new ResizeObserver(() => { fit(canvas); ask(); }).observe(canvas);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; ask(); }).observe(canvas);
    return {
      get current() { return to; },
      get visible() { return visible; },
      show(n) {
        if (n === to) return;
        from = to; to = n;
        start = still ? -1e9 : performance.now();
        ask();
      }
    };
  }

  return { model, picture, morph, still };
})();
