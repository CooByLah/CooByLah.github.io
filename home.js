// Halaman depan: bahasa, menu, gambar blok, dan formulir pesan
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* mode privat */ } } };

  // ---- alamat menu lama ----
  const OLD = { projects: 'work', resourcepacks: 'services', experience: 'about', journey: 'about', process: 'services' };
  const page = location.hash.slice(1);
  if (OLD[page]) location.replace('#' + OLD[page]);

  // ---- bahasa: teks Indonesia ada di atribut data-id ----
  const nodes = $$('[data-id]').map(el => ({ el, en: el.textContent, id: el.dataset.id }));
  let lang = store.get('lang') === 'id' ? 'id' : 'en';
  const say = (en, id) => lang === 'id' ? id : en;

  const HINT = {
    website: ['What is it for, how many pages, and any site you like the look of', 'Untuk apa, berapa halaman, dan contoh situs yang kamu suka'],
    webapp: ['Who uses it, what they do in it, and what data it stores', 'Siapa pemakainya, apa yang mereka lakukan, dan data apa yang disimpan'],
    plugin: ['Server version, the feature you want, and plugins it must work with', 'Versi server, fitur yang diinginkan, dan plugin yang harus cocok'],
    pack: ['Server version, Nexo / ItemsAdder / Oraxen, and the number of items', 'Versi server, Nexo / ItemsAdder / Oraxen, dan jumlah item'],
    team: ['Server or company name, the role, and hours per week', 'Nama server atau perusahaan, posisi, dan jam per minggu']
  };
  const TITLE = {
    website: ['Website project', 'Proyek website'], webapp: ['Web app project', 'Proyek aplikasi web'], plugin: ['Minecraft plugin', 'Plugin Minecraft'],
    pack: ['Resource pack setup', 'Pemasangan resource pack'], team: ['Developer position', 'Lowongan developer']
  };
  const about = $('#b-about'), budget = $('#b-budget'), when = $('#b-when'), status = $('.status');
  const kind = () => $('[name=kind]:checked').value;
  const hint = () => { about.placeholder = say(...HINT[kind()]); };

  function applyLang() {
    nodes.forEach(n => { n.el.textContent = lang === 'id' ? n.id : n.en; });
    document.documentElement.lang = lang;
    const b = $('.lang');
    b.textContent = lang === 'id' ? 'EN' : 'ID';
    b.setAttribute('aria-label', lang === 'id' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia');
    status.textContent = '';
    hint();
  }
  $('.lang').addEventListener('click', () => { lang = lang === 'id' ? 'en' : 'id'; store.set('lang', lang); applyLang(); });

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
    'Budget: ' + budget.value.trim(),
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
    status.textContent = ok ? say('Copied. Send it to CooBy on Discord.', 'Tersalin. Kirim ke CooBy di Discord.') : say('Copying was blocked by the browser.', 'Browser menolak penyalinan.');
  }));
  $('#copy-discord').addEventListener('click', e => copy('CooBy', ok => {
    const b = e.target;
    b.textContent = ok ? say('Copied', 'Tersalin') : 'CooBy';
    setTimeout(() => { b.textContent = say('Copy', 'Salin'); }, 1500);
  }));
  applyLang();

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

  // ---- gambar blok ----
  $$('[data-model]').forEach(c => Voxel.picture(c, SCENE[c.dataset.model]));
  const art = Voxel.morph($('#blocks'), [SCENE.web, SCENE.island]);
  const show = n => { art.show(n); $$('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.scene === n))); };
  // berganti sendiri sampai pengunjung memilih
  const timer = Voxel.still ? 0 : setInterval(() => { if (art.visible && !document.hidden) show(1 - art.current); }, 7000);
  const choose = n => { clearInterval(timer); show(n); };
  $$('[data-scene]').forEach(b => b.addEventListener('click', () => choose(+b.dataset.scene)));
  $('#blocks').addEventListener('click', () => choose(1 - art.current));
}
