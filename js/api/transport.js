/**
 * Zugriff auf transport.opendata.ch (Schweizer ÖV, ohne API-Key).
 * Achtung: In dieser API ist x die geografische Breite und y die Länge.
 */
import { cached, fetchJson } from './cache.js';
import { CONFIG } from '../config.js';

const BASE = 'https://transport.opendata.ch/v1';
const PAGE_SIZE = 8;

/** Nächstgelegene Haltestellen zu einer Koordinate (sortiert nach Distanz). */
export async function findNearbyStations({ latitude, longitude }, count = 3) {
  const params = new URLSearchParams({ x: latitude.toFixed(5), y: longitude.toFixed(5), type: 'station' });
  const key = `stations-${latitude.toFixed(3)}-${longitude.toFixed(3)}`;
  const { data } = await cached(key, 24 * 60 * 60 * 1000, () => fetchJson(`${BASE}/locations?${params}`));
  return (data.stations ?? [])
    .filter((s) => s.id && s.name)
    .sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
    .slice(0, count);
}

function formatDateTime(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function toDeparture(entry) {
  return {
    id: `${entry.stop.departureTimestamp}-${entry.category}${entry.number}-${entry.to}`,
    time: new Date(entry.stop.departureTimestamp * 1000),
    delay: entry.stop.delay ?? 0,
    line: `${entry.category ?? ''}${entry.number ?? ''}`.trim(),
    category: entry.category ?? '',
    destination: entry.to,
    platform: entry.stop.platform ?? '',
  };
}

/**
 * Eine Seite Abfahrten ab einem Zeitpunkt. Für die nächste Seite wird
 * die Zeit der letzten Abfahrt übergeben; Doppelte filtert der Aufrufer.
 */
export async function getDepartures(stationId, from = null) {
  const params = new URLSearchParams({ id: stationId, limit: PAGE_SIZE });
  if (from) params.set('datetime', formatDateTime(from));
  const key = `departures-${stationId}-${from ? from.getTime() : 'now'}`;
  const { data } = await cached(key, CONFIG.cacheTtl.departures, () => fetchJson(`${BASE}/stationboard?${params}`));
  return (data.stationboard ?? []).map(toDeparture);
}

/** Paginierung: hängt neue Abfahrten an und entfernt Duplikate. */
export function mergeDepartures(existing, next) {
  const seen = new Set(existing.map((d) => d.id));
  return [...existing, ...next.filter((d) => !seen.has(d.id))];
}
