/*
 * nav.js — Navbar scroll effect, hamburger menu, mobile nav
 * Inner pages (body.inner-page) keep the solid navbar from the start.
 */
const navEl = document.getElementById('nav');
const solidNav = document.body.classList.contains('inner-page');
function updateNav() { navEl.classList.toggle('scrolled', solidNav || window.scrollY > 80); }
updateNav();
window.addEventListener('scroll', updateNav, { passive: true });

function toggleMobileNav() {
  const drawer = document.getElementById('mobileNav');
  const burger = document.getElementById('hamburger');
  const isOpen = drawer.classList.contains('open');
  drawer.classList.toggle('open', !isOpen);
  burger.classList.toggle('open', !isOpen);
  document.body.style.overflow = isOpen ? '' : 'hidden';
}
function closeMobileNav() {
  document.getElementById('mobileNav').classList.remove('open');
  document.getElementById('hamburger').classList.remove('open');
  document.body.style.overflow = '';
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileNav(); });

/* Local preview helper: when pages are opened straight from a folder (file://),
   folder links like ../about/ would show a directory listing. Point them at index.html.
   Has no effect on the live website (https). */
if (location.protocol === 'file:') {
  document.querySelectorAll('a[href]').forEach(a => {
    const h = a.getAttribute('href');
    if (!h || /^(https?:|mailto:|tel:|#|data:)/i.test(h)) return;
    const [path, hash] = h.split('#');
    if (path.endsWith('/')) a.setAttribute('href', path + 'index.html' + (hash ? '#' + hash : ''));
  });
  document.querySelectorAll('[onclick*="location.href"]').forEach(el => {
    el.setAttribute('onclick', el.getAttribute('onclick').replace(/location\.href='([^']*\/)'/, "location.href='$1index.html'"));
  });
}
