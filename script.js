// Menu: tampilkan satu halaman sesuai #hash di alamat
const sections = document.querySelectorAll('[data-page]');
const links = document.querySelectorAll('.menu a');
const menu = document.querySelector('.menu');
const burger = document.querySelector('.burger');
const pages = [...new Set([...sections].map(s => s.dataset.page))];

function show() {
  if (!sections.length) return;
  let page = location.hash.slice(1).split('/')[0]; // #tools/rgb = halaman tools, tab rgb
  if (!pages.includes(page)) page = 'home';
  sections.forEach(s => { s.hidden = s.dataset.page !== page; });
  links.forEach(a => a.classList.toggle('active', a.hash === '#' + page));
  menu.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  window.scrollTo(0, 0);
}

burger.addEventListener('click', () => {
  const open = menu.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
});

window.addEventListener('hashchange', show);
show();

// Video proyek: isi data-video="ID_YOUTUBE" di kartu pada index.html
document.querySelectorAll('[data-video]').forEach(card => {
  const id = card.dataset.video.trim();
  if (!/^[\w-]{11}$/.test(id)) return;
  const frame = document.createElement('iframe');
  frame.className = 'video';
  frame.src = 'https://www.youtube-nocookie.com/embed/' + id;
  frame.title = card.querySelector('h3').textContent + ' demo';
  frame.loading = 'lazy';
  frame.allow = 'fullscreen; picture-in-picture';
  frame.allowFullscreen = true;
  card.prepend(frame);
});

// Latar: pemandangan malam bergaya blok (digambar sendiri di canvas)
(() => {
  const canvas = document.createElement('canvas');
  canvas.className = 'sky';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, stars, land;

  // angka acak tetap, supaya bentuk bukit tidak berubah tiap dimuat
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function build() {
    seed = 7;
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    stars = Array.from({ length: Math.round(w * h / 9000) }, () =>
      ({ x: rnd() * w, y: rnd() * h * 0.7, s: rnd() < 0.85 ? 2 : 3, p: rnd() * 6.28 }));
    land = document.createElement('canvas');
    land.width = w; land.height = h;
    const g = land.getContext('2d');

    // bulan kotak
    const m = Math.max(36, Math.min(72, w * 0.05)), mx = w * 0.84, my = h * 0.16;
    const glow = g.createRadialGradient(mx + m / 2, my + m / 2, m / 2, mx + m / 2, my + m / 2, m * 3.2);
    glow.addColorStop(0, 'rgba(190,225,255,.28)'); glow.addColorStop(1, 'rgba(190,225,255,0)');
    g.fillStyle = glow; g.fillRect(mx - m * 3, my - m * 3, m * 7, m * 7);
    g.fillStyle = '#dcecff'; g.fillRect(mx, my, m, m);
    g.fillStyle = '#b7d0ec';
    g.fillRect(mx + m * .15, my + m * .2, m * .22, m * .22);
    g.fillRect(mx + m * .55, my + m * .55, m * .3, m * .2);
    g.fillRect(mx + m * .62, my + m * .14, m * .14, m * .14);

    // bukit berlapis: belakang -> depan
    [
      { top: .76, amp: 4, size: 26, fill: '#16304a', cap: '#1f4263', trees: 0 },
      { top: .84, amp: 3, size: 22, fill: '#11283a', cap: '#1d5045', trees: .07 },
      { top: .92, amp: 2, size: 20, fill: '#0c1b26', cap: '#2b7a4b', trees: .09 }
    ].forEach(layer => {
      let level = 0, lastTree = -9;
      for (let i = 0; i * layer.size < w; i++) {
        if (rnd() < .45) level = Math.max(-layer.amp, Math.min(layer.amp, level + (rnd() < .5 ? -1 : 1)));
        const x = i * layer.size, y = Math.round((h * layer.top + level * layer.size * .9) / 2) * 2;
        g.fillStyle = layer.fill; g.fillRect(x, y, layer.size + 1, h - y);
        g.fillStyle = layer.cap; g.fillRect(x, y, layer.size + 1, 6);
        if (rnd() < layer.trees && i - lastTree > 3) {
          lastTree = i;
          const s = layer.size;
          g.fillStyle = '#3a2a1e'; g.fillRect(x + s * .25, y - s * 2, s * .5, s * 2);
          g.fillStyle = layer.cap;
          g.fillRect(x - s, y - s * 3.4, s * 3, s * 1.5);
          g.fillRect(x - s * .5, y - s * 4.4, s * 2, s * 1.1);
        }
      }
    });
  }

  function draw(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#070b1a'); sky.addColorStop(.55, '#0e1c36'); sky.addColorStop(1, '#1c3f5c');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    stars.forEach(s => {
      ctx.fillStyle = 'rgba(255,255,255,' + (.35 + .45 * Math.abs(Math.sin(time / 1400 + s.p))) + ')';
      ctx.fillRect(s.x, s.y, s.s, s.s);
    });
    ctx.drawImage(land, 0, 0);
    // kunang-kunang
    for (let i = 0; i < 18; i++) {
      const x = ((i * 137.5 + time / 90 * (i % 3 + 1) / 2) % (w + 40)) - 20;
      const y = h * (.72 + (i * 53 % 24) / 100) + Math.sin(time / 900 + i) * 14;
      ctx.fillStyle = 'rgba(190,255,150,' + (.25 + .6 * Math.abs(Math.sin(time / 700 + i * 2))) + ')';
      ctx.fillRect(x, y, 3, 3);
    }
  }

  build();
  let last = 0;
  function loop(time) {
    if (time - last > 50) { draw(time); last = time; }
    requestAnimationFrame(loop);
  }
  if (still) draw(0); else { draw(0); requestAnimationFrame(loop); }
  window.addEventListener('resize', () => { build(); draw(performance.now()); });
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
