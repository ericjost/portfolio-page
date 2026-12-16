/** Zentrale Einstellungen der Seite. */
export const CONFIG = {
  timezone: 'Europe/Zurich',
  forecastDays: 7,
  cacheTtl: {
    weather: 60 * 60 * 1000, // 1 Stunde
    departures: 60 * 1000, // 1 Minute
  },
  // Formspree-Formular-ID (https://formspree.io), z. B. 'xyzabcd'.
  // Leer: Das Formular bereitet die Nachricht vor und verweist auf LinkedIn.
  formspreeId: '',
  linkedinUrl: 'https://www.linkedin.com/in/ericjost1/',
  fallbackLocation: { name: 'Bern', latitude: 46.9489, longitude: 7.4378 },
};
