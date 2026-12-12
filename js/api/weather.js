/**
 * Golfwetter: kombiniert die Wettervorhersage und die Luftqualität von
 * Open-Meteo (zwei APIs) zu einem Golf-Score von 0 bis 10 pro Platz und Tag.
 * Alle Plätze werden mit je einer Anfrage pro API geladen (mehrere
 * Koordinaten in einer URL) und eine Stunde im localStorage gecacht.
 */
import { cached, fetchJson } from './cache.js';
import { CONFIG } from '../config.js';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const AIR_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

function coords(courses) {
  return {
    latitude: courses.map((c) => c.latitude).join(','),
    longitude: courses.map((c) => c.longitude).join(','),
  };
}

function buildUrl(base, params) {
  return `${base}?${new URLSearchParams(params)}`;
}

/** Open-Meteo liefert bei mehreren Koordinaten ein Array, sonst ein Objekt. */
const asArray = (value) => (Array.isArray(value) ? value : [value]);

async function loadForecast(courses) {
  const url = buildUrl(FORECAST_URL, {
    ...coords(courses),
    daily: 'temperature_2m_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,weather_code',
    timezone: CONFIG.timezone,
    forecast_days: CONFIG.forecastDays,
  });
  return asArray(await fetchJson(url));
}

async function loadAirQuality(courses) {
  const url = buildUrl(AIR_URL, {
    ...coords(courses),
    hourly: 'european_aqi',
    timezone: CONFIG.timezone,
    forecast_days: Math.min(CONFIG.forecastDays, 7),
  });
  return asArray(await fetchJson(url));
}

/** Stündliche AQI-Werte zu einem Tagesmaximum zusammenfassen. */
export function dailyMaxAqi(hourly) {
  const byDay = new Map();
  hourly.time.forEach((time, i) => {
    const day = time.slice(0, 10);
    const value = hourly.european_aqi[i];
    if (value == null) return;
    byDay.set(day, Math.max(byDay.get(day) ?? 0, value));
  });
  return byDay;
}

/**
 * Golf-Score 0–10: Abzüge für Regen, Wind, Kälte/Hitze und schlechte Luft.
 */
export function golfScore({ tempMax, precipitation, precipProbability, windMax, aqi }) {
  let score = 10;
  score -= Math.min(4, precipitation * 1.2);
  score -= (precipProbability ?? 0) / 50;
  score -= Math.max(0, windMax - 15) / 6;
  if (tempMax < 12) score -= (12 - tempMax) * 0.3;
  if (tempMax > 28) score -= (tempMax - 28) * 0.5;
  if (aqi != null && aqi > 40) score -= (aqi - 40) / 20;
  return Math.max(0, Math.min(10, Math.round(score)));
}

/** Vorhersage und Luftqualität pro Platz zu einer Tagesliste kombinieren. */
export function combine(courses, forecasts, airQualities) {
  return courses.map((course, index) => {
    const daily = forecasts[index].daily;
    const aqiByDay = airQualities[index] ? dailyMaxAqi(airQualities[index].hourly) : new Map();

    const days = daily.time.map((date, i) => {
      const values = {
        tempMax: daily.temperature_2m_max[i],
        precipitation: daily.precipitation_sum[i] ?? 0,
        precipProbability: daily.precipitation_probability_max[i],
        windMax: daily.wind_speed_10m_max[i],
        aqi: aqiByDay.get(date) ?? null,
      };
      return { date, weatherCode: daily.weather_code[i], ...values, score: golfScore(values) };
    });

    return { ...course, days };
  });
}

/** Lädt Plätze, Vorhersage und Luftqualität und gibt die kombinierten Daten zurück. */
export async function getGolfWeather() {
  const courses = await fetchJson('data/golf-courses.json');

  return cached('golf-weather-v1', CONFIG.cacheTtl.weather, async () => {
    const [forecasts, airQualities] = await Promise.all([
      loadForecast(courses),
      // Luftqualität ist optional: fällt sie aus, wird ohne AQI gerechnet.
      loadAirQuality(courses).catch(() => []),
    ]);
    return combine(courses, forecasts, airQualities);
  });
}
