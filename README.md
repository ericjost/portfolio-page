# Portfolio – Eric Jost

Persönliche Portfolioseite für das Modul **Web Engineering** (Abgabe 18.12.2026).

**Live:** https://ericjost.github.io/portfolio-page/

## Ziele

- Vollständig responsive (Mobile, Tablet, Desktop, 320–1920 px)
- Sauber getrenntes HTML, CSS und JavaScript (ES-Module, kein Build-Schritt)
- Live-Daten aus öffentlichen APIs:
  - **Golfwetter** für Plätze rund um Bern (Open-Meteo, Leaflet-Karte, D3.js-Diagramm)
  - **ÖV in deiner Nähe** über Geolocation und transport.opendata.ch, mit nachladbaren Abfahrten
- Caching im `localStorage`, damit die APIs nicht unnötig belastet werden
- Kontaktformular mit Validierung

## Struktur

```
index.html
css/        Styles nach Aufgabe getrennt
js/
  main.js   Einstiegspunkt
  api/      API-Zugriffe und Cache
  ui/       Navigation, Theme, Formular, Listen
  charts/   Karte und Diagramme
data/       Lokale JSON-Daten (Skills, Lebenslauf, Projekte)
assets/     Bilder
```

## Lokal starten

ES-Module brauchen einen Webserver, z. B.:

```bash
python3 -m http.server 8000
```

Danach http://localhost:8000 öffnen.

## Einsatz von KI

Diese Seite wurde mit Unterstützung von Claude (Anthropic) entwickelt, wie im Modul vorgesehen.
Commits, an denen Claude mitgearbeitet hat, sind mit `Co-Authored-By: Claude` gekennzeichnet.
