/**
 * Rendert den Lebenslauf aus data/timeline.json als geordnete Liste.
 */

const TYPE_LABELS = { work: 'Beruf', education: 'Ausbildung' };

function createItem({ period, title, place, type }) {
  const item = document.createElement('li');
  item.className = `timeline__item timeline__item--${type}`;

  const time = document.createElement('p');
  time.className = 'timeline__period';
  time.textContent = period;

  const heading = document.createElement('h3');
  heading.className = 'timeline__title';
  heading.textContent = title;

  const meta = document.createElement('p');
  meta.className = 'timeline__place';
  meta.textContent = `${place} · ${TYPE_LABELS[type] ?? ''}`;

  item.append(time, heading, meta);
  return item;
}

export async function initTimeline() {
  const list = document.querySelector('[data-timeline]');
  if (!list) return;

  try {
    const response = await fetch('data/timeline.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const entries = await response.json();
    list.replaceChildren(...entries.map(createItem));
  } catch (error) {
    list.innerHTML = '<li class="timeline__error">Lebenslauf konnte nicht geladen werden.</li>';
    console.error('Timeline:', error);
  }
}
