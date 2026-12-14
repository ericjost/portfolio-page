/**
 * Einstiegspunkt der Seite.
 * Die einzelnen Module (Navigation, Theme, Widgets) werden hier initialisiert.
 */
import { initNav } from './ui/nav.js';
import { initTimeline } from './ui/timeline.js';
import { initTheme } from './ui/theme.js';
import { initProjects } from './ui/projects.js';
import { initGolf } from './ui/golf.js';

function init() {
  document.documentElement.classList.add('js');
  initNav();
  initTheme();
  initTimeline();
  initProjects();
  initGolf().then((golf) => golf?.selectInitial());
  // D3 wird nur bei Bedarf geladen, damit ein CDN-Ausfall den Rest der Seite nicht blockiert.
  import('./charts/skills.js')
    .then(({ initSkillsChart }) => initSkillsChart())
    .catch((error) => console.error('Skills-Diagramm konnte nicht geladen werden:', error));
}

init();
