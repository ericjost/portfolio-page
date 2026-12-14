/**
 * Leaflet-Karte der Golfplätze. Die Marker sind nach dem heutigen
 * Golf-Score eingefärbt; ein Klick wählt den Platz aus.
 */
import L from 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/+esm';

const COLORS = { good: '#14b8a6', ok: '#f59e0b', bad: '#ef4444' };

export function scoreLevel(score) {
  if (score >= 7) return 'good';
  if (score >= 4) return 'ok';
  return 'bad';
}

export function createGolfMap(element, courses, onSelect) {
  const map = L.map(element, { scrollWheelZoom: false });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  const markers = new Map();
  courses.forEach((course) => {
    const today = course.days[0];
    const marker = L.circleMarker([course.latitude, course.longitude], {
      radius: 11,
      weight: 3,
      color: '#ffffff',
      fillColor: COLORS[scoreLevel(today.score)],
      fillOpacity: 0.95,
    })
      .addTo(map)
      .bindTooltip(`${course.name}: ${today.score}/10`, { direction: 'top', offset: [0, -10] })
      .on('click', () => onSelect(course.id));
    markers.set(course.id, marker);
  });

  map.fitBounds(L.latLngBounds(courses.map((c) => [c.latitude, c.longitude])), { padding: [32, 32] });

  // Karte neu berechnen, wenn sich die Grösse des Containers ändert (z. B. Drehen des Handys).
  new ResizeObserver(() => map.invalidateSize()).observe(element);

  return {
    select(id) {
      markers.forEach((marker, key) => {
        marker.setStyle({ radius: key === id ? 15 : 11, weight: key === id ? 4 : 3 });
        if (key === id) marker.bringToFront();
      });
    },
  };
}
