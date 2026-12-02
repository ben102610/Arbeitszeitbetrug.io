# Arbeitszeitbetrug.io – Version 2.0

Ein browserbasiertes Top-Down-Stealth-Spiel in Pixel-Art-Optik.

## Was ist neu in V2?

- Größere Welt mit 60 × 40 Kacheln (1.920 × 1.280 Pixel)
- Mehrere unterschiedliche Bürobereiche mit eigenen Bodenfarben
- Großraumbüro, Konferenzraum, Chefzimmer, Drucker/Lager, Kaffeeküche, Mandys Büro, Toiletten und Pausenraum
- Detailliertere Möbel: Schreibtische, Monitore, Aktenschränke, Drucker, Kühlschrank, Sofa, Pflanzen, Wasserspender und Snackautomat
- Neue Figurenzeichnung und animierte Laufbewegung
- Kamera folgt dem Spieler
- Chef-Patrouille, Sicht-Radius und Wände als Sichtblocker
- Vier wiederholbare 5-Sekunden-Aktionen
- Mobile Joystick-Steuerung und Desktop-Tastatur

## Lokal starten

`index.html` direkt im Browser öffnen oder einen lokalen Server starten:

```bash
python -m http.server 8000
```

Dann `http://localhost:8000` aufrufen.

## Steuerung

- PC: WASD oder Pfeiltasten
- PC-Aktion: E oder Enter
- Handy: virtueller Joystick und Aktionsbutton
- ESC / Pause-Button: Pause
- Bewegung während einer Aktion bricht sie ab

## GitHub Pages

1. ZIP entpacken.
2. Alle vier Projektdateien ins Root-Verzeichnis deines GitHub-Repositories laden.
3. Repository → Settings → Pages öffnen.
4. `Deploy from a branch` wählen.
5. Branch `main`, Ordner `/ (root)` auswählen und speichern.

## Dateien

- `index.html` – Spieloberfläche
- `style.css` – Layout und Touch-Steuerung
- `game.js` – Welt, Rendering, Kollision, Chef-KI und Spielregeln
- `README.md` – Anleitung

## Hinweis

Die V2-Grafik wird prozedural im Canvas gezeichnet. Dadurch benötigt das Projekt keine externen Sprite-Dateien oder Build-Tools. Die Grafik ist eine deutlich ausgebaute Pixel-Art-Basis; echte Sprite-Sheets, Sound und feinere Animationen können in späteren Versionen ergänzt werden.
