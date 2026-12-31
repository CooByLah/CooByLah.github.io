// Halaman depan: bahasa, menu, gambar blok, dan formulir pesan
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

  // ---- alamat: /services di website, #services saat file dibuka langsung dari komputer ----
  const OLD = { projects: 'work', resourcepacks: 'services', experience: 'about', journey: 'about', process: 'services', home: '', main: '' };
  const clean = location.protocol !== 'file:';
  const here = () => location.hash.slice(1) || (clean ? location.pathname.replace(/^\/(index\.html)?|\/$/g, '') : '');
  const now = OLD[here()] ?? here();
  if (clean) {
    // gambar dan berkas tetap dicari dari halaman utama walau alamatnya /tools/rgb
    document.head.prepend(Object.assign(document.createElement('base'), { href: '/' }));
    history.replaceState(null, '', '/' + now);
  } else if (OLD[here()]) location.replace('#' + now);

  // ---- satu halaman: tools menampilkan alat, selain itu isi utama ----
  const site = $('#site'), tools = $('#tools');
  function route() {
    const [name, tab] = here().split('/'), on = name === 'tools', changed = tools.hidden === on;
    site.hidden = on; tools.hidden = !on;
    $('.menu a[href="#tools"]').classList.toggle('active', on);
    if (on && tab) $('.tabs [data-tab="' + CSS.escape(tab) + '"]')?.click();
    if (changed) { const target = !on && name && document.getElementById(name); target ? target.scrollIntoView({ behavior: 'instant' }) : scrollTo({ top: 0, behavior: 'instant' }); }
    dim();
  }
  // latar sedikit meredup saat membaca ke bawah
  const dim = () => {
    document.documentElement.style.setProperty('--veil', site.hidden ? .35 : Math.min(1, scrollY / innerHeight) * .5);
    $('.top').classList.toggle('stuck', scrollY > 20 || site.hidden);
  };
  addEventListener(clean ? 'popstate' : 'hashchange', route);
  addEventListener('scroll', dim, { passive: true });
  route();
  if (clean) {
    if (!site.hidden && now) document.getElementById(now)?.scrollIntoView({ behavior: 'instant' });
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const id = a.getAttribute('href').slice(1);
      if (id === 'main') { const m = document.getElementById('main'); m.tabIndex = -1; m.focus(); return; }
      const to = '/' + (id === 'home' ? '' : id), moved = site.hidden !== (id === 'tools');
      if (location.pathname !== to) history.pushState(null, '', to);
      route();
      if (id === 'home') scrollTo({ top: 0 });
      else if (id !== 'tools' && !moved) document.getElementById(id)?.scrollIntoView();
      mark();
    });
  }

  // ---- bahasa: teks Indonesia ada di atribut data-id ----
  const nodes = $$('[data-id]').map(el => ({ el, en: el.textContent, id: el.dataset.id }));
  const say = (en, id) => lang === 'id' ? id : en;

  const HINT = {
    website: ['What is it for, how many pages, and any site you like the look of', 'Untuk apa, berapa halaman, dan contoh situs yang kamu suka'],
    webapp: ['What it should do, who uses it, and an example if you have one', 'Fungsinya apa, siapa pemakainya, dan contoh kalau ada'],
    plugin: ['Server version, the feature you want, and plugins it must work with', 'Versi server, fitur yang diinginkan, dan plugin yang harus cocok'],
    pack: ['Server version, Nexo / ItemsAdder / Oraxen, and the number of items', 'Versi server, Nexo / ItemsAdder / Oraxen, dan jumlah item'],
    team: ['Server or company name, the role, and hours per week', 'Nama server atau perusahaan, posisi, dan jam per minggu']
  };
  const TITLE = {
    website: ['Website project', 'Proyek website'], webapp: ['Web tool project', 'Proyek alat web'], plugin: ['Minecraft plugin', 'Plugin Minecraft'],
    pack: ['Resource pack setup', 'Pemasangan resource pack'], team: ['Developer position', 'Lowongan developer']
  };
  const about = $('#b-about'), budget = $('#b-budget'), when = $('#b-when'), status = $('.status');
  const kind = () => $('[name=kind]:checked').value;
  const hint = () => { about.placeholder = say(...HINT[kind()]); };

  function translate() {
    nodes.forEach(n => { n.el.textContent = lang === 'id' ? n.id : n.en; });
    $('.lang').setAttribute('aria-label', lang === 'id' ? 'EN, switch to English' : 'ID, ganti ke Bahasa Indonesia');
    status.textContent = '';
    hint();
  }
  addEventListener('langchange', translate);

  // ---- menu ponsel ----
  const menu = $('.menu'), burger = $('.burger');
  const toggle = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)); };
  burger.addEventListener('click', () => toggle(!menu.classList.contains('open')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });

  // ---- formulir ----
  const message = () => [
    say('Hi CooBy,', 'Halo CooBy,'), '',
    say('I need: ', 'Saya butuh: ') + say(...TITLE[kind()]),
    about.value.trim() || say('Details: ', 'Detail: '), '',
    'Budget (USD): ' + budget.value.trim(),
    say('Deadline: ', 'Target selesai: ') + when.value.trim()
  ].join('\n');
  async function copy(text, done) {
    let ok = true;
    try { await navigator.clipboard.writeText(text); } catch {
      const area = Object.assign(document.createElement('textarea'), { value: text });
      document.body.append(area); area.select(); ok = document.execCommand('copy'); area.remove();
    }
    done(ok);
  }
  $$('[name=kind]').forEach(r => r.addEventListener('change', hint));
  $$('[data-pick]').forEach(a => a.addEventListener('click', () => { $('[name=kind][value=' + a.dataset.pick + ']').checked = true; hint(); }));
  $('#brief').addEventListener('submit', e => {
    e.preventDefault();
    location.href = 'mailto:coobylah@gmail.com?subject=' + encodeURIComponent(say(...TITLE[kind()])) + '&body=' + encodeURIComponent(message().replace(/\n/g, '\r\n'));
    status.textContent = say('If no email app opened, copy the message instead.', 'Kalau aplikasi email tidak terbuka, salin saja pesannya.');
  });
  $('#copy-brief').addEventListener('click', () => copy(message(), ok => {
    status.textContent = ok ? say('Copied. Send it to coobylah on Discord.', 'Tersalin. Kirim ke coobylah di Discord.') : say('Copying was blocked by the browser.', 'Browser menolak penyalinan.');
  }));
  $('#copy-discord').addEventListener('click', e => copy('coobylah', ok => {
    const b = e.target;
    b.textContent = ok ? say('Copied', 'Tersalin') : 'coobylah';
    setTimeout(() => { b.textContent = say('Copy', 'Salin'); }, 1500);
  }));
  translate();

  // ---- rekaman asli menggantikan ilustrasi ----
  $$('[data-media]').forEach(card => {
    const src = card.dataset.media.trim(), name = card.querySelector('h4').textContent;
    if (!src) return;
    let el;
    if (/^[\w-]{11}$/.test(src)) el = Object.assign(document.createElement('iframe'), { src: 'https://www.youtube-nocookie.com/embed/' + src, title: name, loading: 'lazy', allowFullscreen: true });
    else if (/\.(mp4|webm)$/i.test(src)) el = Object.assign(document.createElement('video'), { src, controls: true, muted: true, loop: true, playsInline: true, preload: 'metadata' });
    else el = Object.assign(document.createElement('img'), { src, alt: name, loading: 'lazy' });
    el.className = 'media';
    card.querySelector('canvas').replaceWith(el);
  });

  // ---- video hanya berputar saat terlihat ----
  $$('.clip').forEach(v => {
    if (Voxel.still) { v.controls = true; return; }
    new IntersectionObserver(([e]) => { e.isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause(); }, { threshold: .3 }).observe(v);
  });

  // ---- gambar blok ----
  $$('[data-model]').forEach(c => Voxel.picture(c, SCENE[c.dataset.model]));
  const art = Voxel.morph($('#blocks'), [SCENE.web, SCENE.island]);
  const show = n => { art.show(n); $$('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.scene === n))); };
  // berganti sendiri sampai pengunjung memilih
  const timer = Voxel.still ? 0 : setInterval(() => { if (art.visible && !document.hidden) show(1 - art.current); }, 7000);
  const choose = n => { clearInterval(timer); show(n); };
  $$('[data-scene]').forEach(b => b.addEventListener('click', () => choose(+b.dataset.scene)));
  $('#blocks').addEventListener('click', () => choose(1 - art.current));

  // ---- tombol ganti pemandangan, di samping tombol musik ----
  const next = Object.assign(document.createElement('button'), { type: 'button', className: 'music-toggle scene', textContent: '◐' });
  const label = () => { next.title = next.ariaLabel = say('Change the scenery', 'Ganti pemandangan'); };
  next.addEventListener('click', () => dispatchEvent(new Event('scenenext')));
  addEventListener('langchange', label);
  label();
  $('.music-row')?.append(next);

  // ---- menu menandai bagian yang sedang dibaca ----
  const parts = ['services', 'work', 'about', 'contact'].map(id => document.getElementById(id));
  function mark() {
    const now = site.hidden ? null : parts.filter(p => p.getBoundingClientRect().top < innerHeight * .4).pop();
    $$('.menu a:not(.btn):not([href="#tools"])').forEach(a => a.classList.toggle('active', !!now && a.hash === '#' + now.id));
  }
  addEventListener('scroll', mark, { passive: true });
  addEventListener(clean ? 'popstate' : 'hashchange', mark);
  mark();

  // ---- klik gambar untuk memperbesar ----
  const zoom = $('#zoom'), big = zoom.querySelector('img');
  $$('.show img').forEach(img => {
    img.classList.add('zoomable');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    const open = () => { big.src = img.src; big.alt = img.alt; zoom.showModal(); };
    img.addEventListener('click', open);
    img.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  zoom.addEventListener('click', () => zoom.close());

  // ---- panel muncul halus; yang sudah terlihat tidak disembunyikan ----
  if (!Voxel.still) {
    const seen = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); setTimeout(() => e.target.classList.remove('rise', 'in'), 700); } }), { rootMargin: '0px 0px -6% 0px' });
    $$('#site .panel, .plugins article, .more div').forEach(p => { if (p.getBoundingClientRect().top > innerHeight) { p.classList.add('rise'); seen.observe(p); } });
  }

  // ---- petunjuk musik pamit setelah beberapa detik ----
  setTimeout(() => $('.music-hint')?.classList.add('gone'), 6000);
}
