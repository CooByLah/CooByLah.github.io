// Menu: tampilkan satu halaman sesuai #hash di alamat
const sections = document.querySelectorAll('[data-page]');
const links = document.querySelectorAll('.menu a');
const menu = document.querySelector('.menu');
const burger = document.querySelector('.burger');
const pages = [...new Set([...sections].map(s => s.dataset.page))];

function show() {
  if (!sections.length) return;
  let page = location.hash.slice(1);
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

// Latar: blok kecil melayang ke atas
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sky = document.createElement('div');
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  const count = window.innerWidth < 720 ? 10 : 22;
  for (let i = 0; i < count; i++) {
    const block = document.createElement('i');
    const size = 8 + Math.random() * 26;
    block.style.width = block.style.height = size + 'px';
    block.style.left = Math.random() * 100 + '%';
    block.style.animationDuration = 18 + Math.random() * 24 + 's';
    block.style.animationDelay = -Math.random() * 40 + 's';
    if (i % 3 === 0) block.classList.add('blue');
    sky.appendChild(block);
  }
  document.body.prepend(sky);
}
