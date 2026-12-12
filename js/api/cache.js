/**
 * Kleiner Cache auf Basis von localStorage.
 * Jeder Eintrag speichert Zeitstempel und Daten; nach Ablauf der TTL
 * wird neu geladen. Fehler (privater Modus, voller Speicher) werden
 * abgefangen, die Seite funktioniert dann einfach ohne Cache.
 */

const PREFIX = 'portfolio-cache:';

function read(key) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key, data) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify({ savedAt: Date.now(), data }));
  } catch (error) {
    if (error.name === 'QuotaExceededError') clearExpired(0);
  }
}

/** Entfernt Einträge, die älter als maxAge (ms) sind. */
export function clearExpired(maxAge) {
  try {
    Object.keys(localStorage)
      .filter((key) => key.startsWith(PREFIX))
      .forEach((key) => {
        const entry = JSON.parse(localStorage.getItem(key) || 'null');
        if (!entry || Date.now() - entry.savedAt > maxAge) localStorage.removeItem(key);
      });
  } catch {
    /* localStorage nicht verfügbar */
  }
}

/**
 * Liefert Daten aus dem Cache, solange sie jünger als ttl (ms) sind,
 * sonst wird loader() aufgerufen und das Ergebnis gespeichert.
 * Schlägt das Laden fehl, werden – falls vorhanden – veraltete Daten
 * zurückgegeben, damit die Seite trotzdem etwas anzeigen kann.
 */
export async function cached(key, ttl, loader) {
  const entry = read(key);
  if (entry && Date.now() - entry.savedAt < ttl) {
    return { data: entry.data, fromCache: true, savedAt: entry.savedAt };
  }

  try {
    const data = await loader();
    write(key, data);
    return { data, fromCache: false, savedAt: Date.now() };
  } catch (error) {
    if (entry) return { data: entry.data, fromCache: true, stale: true, savedAt: entry.savedAt };
    throw error;
  }
}

/** fetch mit Timeout und Fehlermeldung bei HTTP-Fehlern. */
export async function fetchJson(url, { timeout = 8000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} für ${url}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}
