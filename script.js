// Menu: tampilkan satu halaman sesuai #hash di alamat
const sections = document.querySelectorAll('[data-page]');
const links = document.querySelectorAll('.menu a');
const menu = document.querySelector('.menu');
const burger = document.querySelector('.burger');
const pages = [...new Set([...sections].map(s => s.dataset.page))];

function show() {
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
