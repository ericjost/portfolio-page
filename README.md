# Portfolio – Eric Jost

Persönliche Portfolioseite für das Modul **Web Engineering** an der BFH (Abgabe 18.12.2026).

- **Live:** https://ericjost.github.io/portfolio-page/
- **Repository:** https://github.com/ericjost/portfolio-page

## Funktionen

| Bereich | Was passiert |
| --- | --- |
| Navigation | Sticky Header, Hamburger-Menü unter 900px, aktive Sektion wird hervorgehoben |
| Hell-/Dunkelmodus | Umschalter im Header, Wahl wird im `localStorage` gespeichert, sonst Systemeinstellung |
| Über mich | Lebenslauf wird aus `data/timeline.json` gerendert |
| Skills | Horizontales Balkendiagramm mit **D3.js** aus `data/skills.json` |
| Projekte | Karten aus `data/projects.json` mit Filter nach Kategorie |
| Golfwetter | **Open-Meteo** Wettervorhersage + Luftqualität werden pro Platz zu einem Golf-Score (0–10) kombiniert; **Leaflet**-Karte und D3-Diagramm der nächsten 7 Tage |
| ÖV in deiner Nähe | Geolocation → nächste Haltestellen und Abfahrten über **transport.opendata.ch**, weitere Abfahrten nachladbar |
| Kontakt | Formular mit Live-Validierung (Formspree, falls konfiguriert, sonst Übergabe an LinkedIn) |

## Technik

- Reines HTML, CSS und JavaScript (ES-Module), kein Framework und kein Build-Schritt
- CSS mit Custom Properties (Design-Tokens), Flexbox und Grid, mobile-first mit Breakpoints bei 480, 768, 1024 und 1440px, fluide Schriftgrössen mit `clamp()`
- Externe Bibliotheken werden nur bei Bedarf geladen (`import()`), damit ein CDN-Ausfall den Rest der Seite nicht blockiert
- **Caching:** API-Antworten werden mit Ablaufzeit im `localStorage` gespeichert (Wetter 1 Stunde, Abfahrten 1 Minute); bei Netzwerkfehlern werden ältere Daten angezeigt
- **Datenkombination:** Wetter und Luftqualität (zwei APIs) werden pro Platz und Tag zusammengeführt; Standort → Haltestellen → Abfahrten
- **Pagination:** Abfahrten werden seitenweise ab der letzten angezeigten Abfahrt nachgeladen, Duplikate werden entfernt
- Barrierefreiheit: semantische Landmarks, Skip-Link, Fokus-Stile, `aria-pressed`/`aria-invalid`, Textalternativen für Diagramme, `prefers-reduced-motion`

### Verwendete APIs (ohne API-Key)

- [Open-Meteo Forecast](https://open-meteo.com/en/docs) und [Air Quality](https://open-meteo.com/en/docs/air-quality-api)
- [transport.opendata.ch](https://transport.opendata.ch/docs.html)
- OpenStreetMap-Kacheln für die Karte

## Struktur

```
index.html
assets/img/        Porträt, Favicon
data/              skills.json, timeline.json, projects.json, golf-courses.json
css/
  tokens.css       Farben, Typografie, Abstände (hell/dunkel)
  base.css         Reset, Typografie, Fokus
  layout.css       Container, Sektionen, Raster, Breakpoints
  components.css   Navigation, Buttons, Karten, Formular, Diagramme
js/
  main.js          Einstiegspunkt
  config.js        Einstellungen (Cache-Dauer, Formspree-ID, Fallback-Ort)
  theme-init.js    setzt das Theme vor dem ersten Rendern
  api/             cache.js, weather.js, transport.js
  ui/              nav, theme, timeline, projects, golf, transit, form
  charts/          skills.js, forecast.js (D3), golf-map.js (Leaflet)
```

## Lokal starten

ES-Module brauchen einen Webserver:

```bash
python3 -m http.server 8000
```

Danach http://localhost:8000 öffnen.

## Einsatz von KI

Diese Seite wurde mit Unterstützung von Claude (Anthropic) entwickelt.
Commits, an denen Claude mitgearbeitet hat, sind mit `Co-Authored-By: Claude` gekennzeichnet.
