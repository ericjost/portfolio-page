/**
 * Einstiegspunkt der Seite.
 * Die einzelnen Module (Navigation, Theme, Widgets) werden hier initialisiert.
 */
import { initNav } from './ui/nav.js';
import { initTimeline } from './ui/timeline.js';
import { initTheme } from './ui/theme.js';
import { initProjects } from './ui/projects.js';
import { initGolf } from './ui/golf.js';
import { initTransit } from './ui/transit.js';
import { initContactForm } from './ui/form.js';

function init() {
  document.documentElement.classList.add('js');
  initNav();
  initTheme();
  initTimeline();
  initProjects();
  initTransit();
  initContactForm();
  initGolf().then(async (golf) => {
    if (!golf) return;
    try {
      const { createForecastChart } = await import('./charts/forecast.js');
      const figure = document.querySelector('[data-golf-forecast]');
      const chart = createForecastChart(figure.querySelector('[data-golf-forecast-plot]'));
      golf.onSelect((course) => {
        figure.hidden = false;
        figure.querySelector('[data-golf-forecast-name]').textContent = course.name;
        chart.update(course);
      });
    } catch (error) {
      console.error('Vorhersage-Diagramm konnte nicht geladen werden:', error);
    }
    golf.selectInitial();
  });
  // D3 wird nur bei Bedarf geladen, damit ein CDN-Ausfall den Rest der Seite nicht blockiert.
  import('./charts/skills.js')
    .then(({ initSkillsChart }) => initSkillsChart())
    .catch((error) => console.error('Skills-Diagramm konnte nicht geladen werden:', error));
}

init();
