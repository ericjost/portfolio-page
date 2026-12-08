/**
 * Navigation: Hamburger-Menü auf kleinen Bildschirmen und
 * Hervorhebung der aktuell sichtbaren Sektion.
 */

const MOBILE_QUERY = window.matchMedia('(max-width: 899px)');

function setupToggle(toggle, list) {
  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    list.classList.remove('is-open');
  };

  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    list.classList.toggle('is-open', open);
  });

  list.addEventListener('click', (event) => {
    if (event.target.closest('a') && MOBILE_QUERY.matches) close();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && list.classList.contains('is-open')) {
      close();
      toggle.focus();
    }
  });

  MOBILE_QUERY.addEventListener('change', close);
}

function setupActiveLink(links) {
  const byId = new Map(links.map((link) => [link.hash.slice(1), link]));
  const sections = [...byId.keys()]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .forEach((entry) => {
        links.forEach((link) => {
          const active = link === byId.get(entry.target.id);
          link.classList.toggle('is-active', active);
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
  }, { rootMargin: '-45% 0px -50% 0px' });

  sections.forEach((section) => observer.observe(section));
}

export function initNav() {
  const toggle = document.querySelector('.nav__toggle');
  const list = document.querySelector('.nav__list');
  if (!toggle || !list) return;

  setupToggle(toggle, list);
  setupActiveLink([...list.querySelectorAll('.nav__link')]);
}
