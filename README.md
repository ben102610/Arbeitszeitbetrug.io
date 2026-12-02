# Arbeitszeitbetrug.io

Ein kleines Top-Down-Stealth-Browsergame in Pixel-Art-Optik. Läuft ohne Build-Schritt direkt im Browser und kann als statische Website auf GitHub Pages veröffentlicht werden.

## Lokal starten

Einfach `index.html` im Browser öffnen. Alternativ einen lokalen Server starten:

```bash
python -m http.server 8000
```

Dann `http://localhost:8000` öffnen.

## Steuerung

- PC: WASD oder Pfeiltasten
- Handy: virtueller Joystick
- PC: E oder Enter startet eine Aktion an einer Station
- Handy: Aktionsbutton startet eine Aktion an einer Station
- Bewegung während einer Aktion bricht diese ab
- ESC oder Pause-Button: pausieren

## Spielregeln

- Endlose Runde, bis der Chef dich entdeckt.
- Chef bewegt sich zufällig durch das Büro.
- Sicht-/Gefahrenradius: 160 Pixel.
- Wände blockieren die Sicht.
- Jede Aktion dauert 5 Sekunden.
- Kaffee: 50 Punkte; Mandy: 100; Rauchen: 75; Bier: 150.
- Aktionen sind freiwillig und wiederholbar.
- Persönlicher Highscore wird lokal im Browser gespeichert.

## Auf GitHub hochladen

1. ZIP entpacken.
2. Inhalt in ein neues GitHub-Repository hochladen.
3. In GitHub unter **Settings → Pages** als Quelle **Deploy from a branch** auswählen.
4. Branch `main` und Ordner `/ (root)` auswählen und speichern.
5. Nach dem Deployment stellt GitHub Pages die Website bereit.

## Dateien

- `index.html`: Oberfläche und Menüs
- `style.css`: Layout und mobile Bedienung
- `game.js`: Spielmechanik, Karte, Chef-KI, Aktionen und Rendering

## Hinweise zur ersten Version

Die Grafik wird direkt mit Canvas gezeichnet, damit keine externen Bilddateien nötig sind. Die Karte und die Spielfiguren sind bewusst einfache Pixel-Art-Platzhalter und können später durch richtige Sprites ersetzt werden.
