/**
 * Einstiegspunkt der Seite.
 * Die einzelnen Module (Navigation, Theme, Widgets) werden hier initialisiert.
 */
import { initNav } from './ui/nav.js';
import { initTimeline } from './ui/timeline.js';

function init() {
  document.documentElement.classList.add('js');
  initNav();
  initTimeline();
}

init();
