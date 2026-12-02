# BECOME.

Eine deutschsprachige, lokale Personal-Growth-PWA ohne Konto und Backend.

## Start und Veröffentlichung

Die Dateien in diesem Ordner als Projekt-Root veröffentlichen oder den Ordnerinhalt nach `become/` in einem GitHub-Pages-Projekt kopieren. `start_url`, Asset-Verweise und Service-Worker-Scope sind relativ gehalten, damit auch ein Unterpfad funktioniert. Für Service Worker und Installation die Seite über HTTPS oder `localhost` öffnen; `file://` unterstützt das nicht.

Zum lokalen Betrieb beispielsweise im Projektordner `python -m http.server 8000` starten und `http://localhost:8000/` öffnen. Automatisierte Browserprüfungen liegen unter `/tests.html`.

## Datenmodell und Speicherung

`become-local-v2` ist eine IndexedDB-Datenbank mit einem `state`-Eintrag. `areas` und `tasks` enthalten die aktuell gepflegte Routine-Struktur; `days[YYYY-MM-DD]` enthält eigenständige Tages-Snapshots. Jeder Snapshot speichert Aufgabenname, Punkte, Bereich-ID und damaligen Bereichsnamen, damalige Score-Einstellung und Erledigungsstatus. Routineänderungen wirken daher nicht auf existierende Snapshot-Objekte zurück. Tagesdaten werden anhand lokaler Kalenderdaten erstellt.

Beim ersten Start wird `localStorage['become-pwa-v1']`, falls vorhanden, gelesen. Zusätzlich wird eine vorhandene IndexedDB namens `become-pwa-v1` nach den Stores bzw. Schlüsselwerten `areas`, `tasks`, `done`, `dayPlans` und `dayAreaConfig` durchsucht. Gefundene Daten werden in v2 überführt; die Legacy-Quelle wird nicht gelöscht und eine bereits angelegte v2-Datenbank verhindert einen erneuten Import. Ein fehlerhaftes Legacy-JSON führt zu einer verständlichen Fehlermeldung. Das Theme liegt separat unter `become-theme`. „Alle Nutzerdaten zurücksetzen“ löscht nur den App-Zustand, nicht das Theme.

## Score-Regeln

Bereichs-Score = erledigte Snapshot-Punkte / geplante Snapshot-Punkte. Der Haupt-Score ist der ungewichtete Durchschnitt der Bereiche, die im Snapshot für den Haupt-Score aktiviert waren und mindestens eine geplante Aufgabe haben. Ohne gültigen Bereich wird kein Prozentwert berechnet. Zukünftige Daten werden nicht als Snapshot angelegt.

## PWA und Aktualisierung

Der Service Worker legt App-Shell-Dateien im versionierten Cache `become-shell-v1.0.0` ab. Beim Aktivieren werden ältere `become-shell-*`-Caches entfernt. Navigation nutzt Netzwerk zuerst und fällt offline auf den Cache zurück; statische Assets kommen bei vorhandener Cache-Kopie sofort aus dem Cache und aktualisieren diesen im Hintergrund.

## Tests

`tests.html` führt im Browser 15 Tests zu Datumsarithmetik, Score-Berechnung, Legacy-Import, Validierung und Snapshot-Isolation aus. Für IndexedDB-/Reload-, echte Browser-Neustart-, Offline- und Service-Worker-Update-Tests ist ein Browser mit lokalem oder HTTPS-Server nötig. Der Test-Runner meldet diesen Umgebungsbedarf explizit.
