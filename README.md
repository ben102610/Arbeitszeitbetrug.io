# ARBEITSZEITBETRUG.io

**Version 1.0 · Deutsch · HTML/CSS/JavaScript · Canvas 2D**

Eine humorvolle Büro-Stealth-Simulation: Überlebe den Arbeitstag von 09:00 bis 17:00 Uhr, erledige Missionen, manage deinen Verdacht und lass dich möglichst selten vom Chef erwischen.

## Lokal starten

Das Projekt benötigt keinen Build-Prozess und keine Installation.

1. Repository herunterladen oder klonen.
2. `index.html` direkt im Browser öffnen. Für Browser mit strengen Modulrichtlinien empfiehlt sich ein lokaler statischer Server, z. B. `python -m http.server 8000`.
3. `http://localhost:8000` aufrufen.

## Veröffentlichung auf GitHub Pages

1. Ein neues Repository auf GitHub erstellen.
2. Alle Projektdateien und Ordner aus diesem Projekt hochladen (die `index.html` muss im Root liegen).
3. Im Repository **Settings** öffnen.
4. Links **Pages** auswählen.
5. Unter **Build and deployment** bei **Source** „Deploy from a branch“ wählen.
6. Als Branch `main` und als Ordner `/ (root)` auswählen.
7. **Save** klicken und die veröffentlichte URL nach Abschluss des Deployments aufrufen.

Es ist kein Build-Schritt nötig. Alle Projektpfade sind relativ. Die Google-Fonts-Einbindung in `style.css` ist rein dekorativ; bei fehlender Internetverbindung greifen lokale System-Fallbacks. Das Spiel selbst benötigt keine externen Dienste.

## Steuerung

| Aktion | Desktop | Smartphone |
|---|---|---|
| Bewegen | WASD / Pfeiltasten | Virtueller Joystick |
| Interagieren | E | AKTION |
| Handy-Aktion | – | 📱 |
| Pause | ESC / Pause-Button | Pause-Button |

Gehe nahe an Möbel oder Kollegen heran und drücke Interagieren. Aktionen kosten Spielzeit. Um 17:00 Uhr endet der Tag.

## Spielsysteme

- Isometrisch angelegte, scrollbare Bürofläche mit Arbeitsplätzen, Küche, Drucker, Chefbereich, Konferenz, Empfang, Pflanzen und Deko.
- Bewegliche Spielfigur, acht Kollegen und Chef-KI mit Patrouille und Verdachtsreaktion.
- Charaktereditor mit Frisur, Haarfarbe, Kleidung, Hose, Hautfarbe und Accessoire.
- Aktionen mit Zeit-, Leistungs-, Motivations- und Verdachtsauswirkungen.
- Tagesmissionen, Ereignisse, Dialoge, Tagesbericht, Gehalt und Freitagsauszahlung.
- Lokales Speichern über `localStorage`.
- Web-Audio-Synthese ohne externe Audiodateien; startet erst nach Nutzerinteraktion.
- Touch-Joystick, Touch-Aktionsbuttons und responsive HUD.

## Projektstruktur

```text
/
├── index.html
├── style.css
├── README.md
├── assets/
│   ├── sprites/
│   └── audio/
└── js/
    ├── main.js
    ├── game.js
    ├── world.js
    ├── player.js
    ├── boss.js
    ├── coworkers.js
    ├── interactions.js
    ├── missions.js
    ├── events.js
    ├── audio.js
    └── save.js
```

## Bekannte Einschränkungen / offene Punkte

- Die Grafik ist bewusst prozedurale Canvas-Pixelgrafik; es werden keine externen Sprite-Dateien benötigt.
- Die Darstellung ist isometrisch gestaltet, die Spiellogik nutzt für die Bewegung eine vereinfachte 2D-Koordinatenebene.
- Dialoge und Ereignisse sind aus einem festen Pool kombiniert; es gibt keine Sprachausgabe.
- Audio ist synthetisch und bewusst minimalistisch, keine aufgenommenen Büro-Samples.
- Die Chef-KI ist eine leichte regelbasierte Patrouillen-/Verfolgungslogik, keine komplexe Navigations-KI.
- Browser- und Geräteabdeckung hängt von Canvas, ES-Modulen, Web Audio und LocalStorage des jeweiligen Browsers ab.
