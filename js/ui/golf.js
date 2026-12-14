/**
 * Golfwetter-Sektion: Liste der Plätze mit heutigem Golf-Score,
 * Leaflet-Karte und 7-Tage-Diagramm. Liste, Karte und Diagramm
 * teilen sich die Auswahl des Platzes.
 */
import { getGolfWeather } from '../api/weather.js';

function scoreLevel(score) {
  if (score >= 7) return 'good';
  if (score >= 4) return 'ok';
  return 'bad';
}

function createCourseItem(course) {
  const today = course.days[0];
  const item = document.createElement('li');

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'course';
  button.dataset.course = course.id;
  button.setAttribute('aria-pressed', 'false');

  const name = document.createElement('span');
  name.className = 'course__name';
  const title = document.createElement('strong');
  title.textContent = course.name;
  const place = document.createElement('span');
  place.textContent = course.place;
  name.append(title, place);

  const weather = document.createElement('span');
  weather.className = 'course__weather';
  weather.textContent = `${Math.round(today.tempMax)} °C · ${today.precipitation.toFixed(1)} mm · Wind ${Math.round(today.windMax)} km/h`;

  const score = document.createElement('span');
  score.className = `course__score course__score--${scoreLevel(today.score)}`;
  score.innerHTML = `<span class="visually-hidden">Golf-Score heute: </span>${today.score}<small>/10</small>`;

  button.append(name, weather, score);
  item.append(button);
  return item;
}

async function loadMap(element, courses, onSelect) {
  try {
    const { createGolfMap } = await import('../charts/golf-map.js');
    element.classList.remove('golf__map--loading');
    return createGolfMap(element, courses, onSelect);
  } catch (error) {
    element.textContent = 'Die Karte konnte nicht geladen werden.';
    console.error('Golfkarte:', error);
    return null;
  }
}

export async function initGolf() {
  const section = document.querySelector('[data-golf]');
  if (!section) return null;

  const list = section.querySelector('[data-golf-list]');
  const status = section.querySelector('[data-golf-status]');
  const mapElement = section.querySelector('[data-golf-map]');
  status.textContent = 'Wetterdaten werden geladen …';

  let data;
  try {
    const result = await getGolfWeather();
    data = result.data;
    const time = new Date(result.savedAt).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
    status.textContent = result.stale
      ? `Offline – zeige gespeicherte Daten von ${time}.`
      : `Stand ${time}${result.fromCache ? ' (aus dem Cache)' : ''} · Daten: Open-Meteo`;
  } catch (error) {
    status.textContent = 'Die Wetterdaten konnten nicht geladen werden. Bitte später erneut versuchen.';
    status.classList.add('error-text');
    mapElement?.remove();
    console.error('Golfwetter:', error);
    return null;
  }

  list.replaceChildren(...data.map(createCourseItem));

  const listeners = [];
  let map = null;

  const select = (id) => {
    list.querySelectorAll('[data-course]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.course === id));
    });
    map?.select(id);
    const course = data.find((c) => c.id === id);
    listeners.forEach((fn) => fn(course));
  };

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-course]');
    if (button) select(button.dataset.course);
  });

  if (mapElement) map = await loadMap(mapElement, data, select);

  // Den Platz mit dem besten Score heute vorauswählen.
  const best = [...data].sort((a, b) => b.days[0].score - a.days[0].score)[0];

  return {
    data,
    onSelect(fn) {
      listeners.push(fn);
    },
    selectInitial() {
      select(best.id);
    },
  };
}
