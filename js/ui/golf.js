/**
 * Golfwetter-Sektion: zeigt für jeden Platz den heutigen Golf-Score.
 * Karte (Leaflet) und Vorhersage-Diagramm (D3) bauen darauf auf.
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
  item.className = 'course';

  const name = document.createElement('div');
  name.className = 'course__name';
  name.innerHTML = '<strong></strong><span></span>';
  name.querySelector('strong').textContent = course.name;
  name.querySelector('span').textContent = course.place;

  const weather = document.createElement('p');
  weather.className = 'course__weather';
  weather.textContent = `${Math.round(today.tempMax)} °C · ${today.precipitation.toFixed(1)} mm · Wind ${Math.round(today.windMax)} km/h`;

  const score = document.createElement('p');
  score.className = `course__score course__score--${scoreLevel(today.score)}`;
  score.innerHTML = `<span class="visually-hidden">Golf-Score heute: </span>${today.score}<small>/10</small>`;

  item.append(name, weather, score);
  return item;
}

export async function initGolf() {
  const section = document.querySelector('[data-golf]');
  if (!section) return null;

  const list = section.querySelector('[data-golf-list]');
  const status = section.querySelector('[data-golf-status]');
  status.textContent = 'Wetterdaten werden geladen …';

  try {
    const { data, fromCache, stale, savedAt } = await getGolfWeather();
    list.replaceChildren(...data.map(createCourseItem));

    const time = new Date(savedAt).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
    status.textContent = stale
      ? `Offline – zeige gespeicherte Daten von ${time}.`
      : `Stand ${time}${fromCache ? ' (aus dem Cache)' : ''} · Daten: Open-Meteo`;
    return data;
  } catch (error) {
    status.textContent = 'Die Wetterdaten konnten nicht geladen werden. Bitte später erneut versuchen.';
    status.classList.add('error-text');
    console.error('Golfwetter:', error);
    return null;
  }
}
