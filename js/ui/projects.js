/**
 * Projektkarten aus data/projects.json mit Filter nach Kategorie.
 */

const CATEGORIES = {
  all: 'Alle',
  work: 'Arbeit',
  homelab: 'Homelab',
  renovation: 'Renovieren',
};

function createCard({ title, category, description, tags = [] }) {
  const card = document.createElement('article');
  card.className = 'project-card';
  card.dataset.category = category;

  const badge = document.createElement('span');
  badge.className = 'project-card__badge';
  badge.textContent = CATEGORIES[category] ?? category;

  const heading = document.createElement('h3');
  heading.className = 'project-card__title';
  heading.textContent = title;

  const text = document.createElement('p');
  text.className = 'project-card__text';
  text.textContent = description;

  const tagList = document.createElement('ul');
  tagList.className = 'project-card__tags';
  tagList.setAttribute('aria-label', 'Technologien');
  tags.forEach((tag) => {
    const item = document.createElement('li');
    item.textContent = tag;
    tagList.append(item);
  });

  card.append(badge, heading, text, tagList);
  return card;
}

function createFilter(categories, onSelect) {
  const group = document.createElement('div');
  group.className = 'filter';
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Projekte filtern');

  categories.forEach((key) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter__button';
    button.dataset.filter = key;
    button.textContent = CATEGORIES[key] ?? key;
    button.setAttribute('aria-pressed', String(key === 'all'));
    group.append(button);
  });

  group.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    group.querySelectorAll('[data-filter]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b === button));
    });
    onSelect(button.dataset.filter);
  });

  return group;
}

export async function initProjects() {
  const section = document.querySelector('[data-projects]');
  if (!section) return;

  const grid = section.querySelector('[data-projects-grid]');
  const status = section.querySelector('[data-projects-status]');

  try {
    const response = await fetch('data/projects.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const projects = await response.json();

    const cards = projects.map(createCard);
    grid.replaceChildren(...cards);

    const used = ['all', ...new Set(projects.map((p) => p.category))];
    const filter = createFilter(used, (category) => {
      let visible = 0;
      cards.forEach((card) => {
        const show = category === 'all' || card.dataset.category === category;
        card.hidden = !show;
        if (show) visible += 1;
      });
      status.textContent = `${visible} ${visible === 1 ? 'Projekt' : 'Projekte'} angezeigt`;
    });
    grid.before(filter);
  } catch (error) {
    grid.innerHTML = '<p class="error-text">Projekte konnten nicht geladen werden.</p>';
    console.error('Projekte:', error);
  }
}
