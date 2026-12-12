/** Zentrale Einstellungen der Seite. */
export const CONFIG = {
  timezone: 'Europe/Zurich',
  forecastDays: 7,
  cacheTtl: {
    weather: 60 * 60 * 1000, // 1 Stunde
    departures: 60 * 1000, // 1 Minute
  },
  fallbackLocation: { name: 'Bern', latitude: 46.9489, longitude: 7.4378 },
};
