/**
 * ÖV in deiner Nähe: ermittelt per Geolocation die nächsten Haltestellen
 * und zeigt deren Abfahrten. Ohne Standortfreigabe wird Bern verwendet.
 */
import { findNearbyStations, getDepartures, mergeDepartures } from '../api/transport.js';
import { CONFIG } from '../config.js';

const timeFormat = new Intl.DateTimeFormat('de-CH', { hour: '2-digit', minute: '2-digit' });

function getPosition() {
  return new Promise((resolve, reject) => {
    if (!('geolocation' in navigator)) {
      reject(new Error('unsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      (error) => reject(error),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  });
}

function locationErrorText(error) {
  if (error?.code === 1) return 'Standortfreigabe abgelehnt – ich zeige stattdessen Abfahrten in Bern.';
  if (error?.message === 'unsupported') return 'Dein Browser unterstützt keine Standortabfrage – ich zeige Abfahrten in Bern.';
  return 'Standort konnte nicht ermittelt werden – ich zeige Abfahrten in Bern.';
}

function createDepartureRow(dep) {
  const row = document.createElement('li');
  row.className = 'departure';

  const time = document.createElement('time');
  time.className = 'departure__time';
  time.dateTime = dep.time.toISOString();
  time.textContent = timeFormat.format(dep.time);
  if (dep.delay > 0) {
    const delay = document.createElement('span');
    delay.className = 'departure__delay';
    delay.textContent = `+${dep.delay}`;
    time.append(' ', delay);
  }

  const line = document.createElement('span');
  line.className = 'departure__line';
  line.textContent = dep.line || dep.category || '–';

  const dest = document.createElement('span');
  dest.className = 'departure__dest';
  dest.textContent = dep.destination;

  const platform = document.createElement('span');
  platform.className = 'departure__platform';
  platform.textContent = dep.platform ? `Gl./Kante ${dep.platform}` : '';

  row.append(time, line, dest, platform);
  return row;
}

export function initTransit() {
  const section = document.querySelector('[data-transit]');
  if (!section) return;

  const locateButton = section.querySelector('[data-transit-locate]');
  const status = section.querySelector('[data-transit-status]');
  const board = section.querySelector('[data-transit-board]');
  const stationSelect = section.querySelector('[data-transit-station]');
  const list = section.querySelector('[data-transit-list]');
  const moreButton = section.querySelector('[data-transit-more]');

  let stations = [];
  let departures = [];

  const setStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle('error-text', isError);
  };

  async function showStation(stationId) {
    departures = [];
    list.replaceChildren();
    moreButton.hidden = true;
    setStatus('Abfahrten werden geladen …');
    try {
      departures = await getDepartures(stationId);
      list.replaceChildren(...departures.map(createDepartureRow));
      moreButton.hidden = departures.length === 0;
      setStatus(departures.length ? '' : 'Keine Abfahrten gefunden.');
    } catch (error) {
      setStatus('Abfahrten konnten nicht geladen werden. Bist du offline?', true);
      console.error('Abfahrten:', error);
    }
  }

  async function loadMore() {
    const last = departures.at(-1);
    if (!last) return;
    moreButton.disabled = true;
    try {
      const next = await getDepartures(stationSelect.value, last.time);
      const merged = mergeDepartures(departures, next);
      const added = merged.slice(departures.length);
      departures = merged;
      list.append(...added.map(createDepartureRow));
      if (added.length === 0) moreButton.hidden = true;
    } catch (error) {
      setStatus('Weitere Abfahrten konnten nicht geladen werden.', true);
      console.error('Weitere Abfahrten:', error);
    } finally {
      moreButton.disabled = false;
    }
  }

  async function start(position, note = '') {
    setStatus('Haltestellen werden gesucht …');
    try {
      stations = await findNearbyStations(position);
    } catch (error) {
      setStatus('Haltestellen konnten nicht geladen werden. Bist du offline?', true);
      console.error('Haltestellen:', error);
      return;
    }
    if (stations.length === 0) {
      setStatus('Keine Haltestelle in der Nähe gefunden.');
      return;
    }

    stationSelect.replaceChildren(...stations.map((s) => {
      const option = document.createElement('option');
      option.value = s.id;
      option.textContent = s.distance != null ? `${s.name} (${Math.round(s.distance)} m)` : s.name;
      return option;
    }));
    board.hidden = false;
    await showStation(stations[0].id);
    if (note) setStatus(note);
  }

  locateButton.addEventListener('click', async () => {
    locateButton.disabled = true;
    setStatus('Standort wird ermittelt …');
    try {
      await start(await getPosition());
    } catch (error) {
      await start(CONFIG.fallbackLocation, locationErrorText(error));
    } finally {
      locateButton.disabled = false;
    }
  });

  stationSelect.addEventListener('change', () => showStation(stationSelect.value));
  moreButton.addEventListener('click', loadMore);
}
