# Klassen-Tafel

Ein Classroom-Screen für den Unterricht, der ganz im Browser läuft. Er braucht kein Konto, keinen Server und keine Installation.

## Werkzeuge

Unten in der Leiste holst du Fenster auf die Tafel. Jedes Fenster kannst du an der Kopfzeile verschieben, an der Ecke unten rechts größer ziehen und mit dem X schließen. Die Schrift wächst mit der Fenstergröße mit.

| Werkzeug | Was es kann |
|---|---|
| **Aufgaben** | To-do-Liste für die Kinder: Überschrift und Aufgaben direkt anklicken und ändern, abhaken, umsortieren, löschen. Der Stift oben blendet die Eingabezeile aus. |
| **Timer** | Countdown mit Vorgaben (1 bis 20 min), ±1 Minute, Gong am Ende. Auf die Zahl klicken, um eine Zeit einzutippen (z. B. `7` oder `2:30`). |
| **Stoppuhr** | Mit Zehntelsekunden. |
| **Uhr** | Digital oder als Zeigeruhr (Pfeil-Symbol oben), mit Datum. |
| **Zufall** | Zieht einen Namen aus der Klassenliste, auf Wunsch ohne Wiederholung. |
| **Gruppen** | Teilt die Klasse zufällig auf: nach Anzahl Gruppen oder Personen pro Gruppe. |
| **Ampel** | Rot, Gelb, Grün per Klick. |
| **Lärm** | Lautstärke-Messer über das Mikrofon, mit Gesicht, Grenze und Zähler. |
| **Symbole** | Arbeitsform anzeigen: Einzel-, Partner-, Gruppenarbeit, Leise arbeiten, Flüstern, Melden, Augen nach vorne, Pause. |
| **Würfel** | 1 bis 6 Würfel mit Summe. |
| **Text** | Notizzettel, die Schrift passt sich der Größe an. Farbe über das Kreis-Symbol. |
| **Zeichnen** | Tafel zum Malen in fünf Farben, mit Radierer und Rückgängig. Papier blanko, kariert oder liniert. |
| **QR-Code** | Link eingeben, die Kinder scannen ihn mit dem Tablet. |

Rechts in der Leiste: **Hintergrund**, **Klassen** (Namenslisten), **Vollbild** (auch Taste `F`) und **Ausblenden**.

## YouTube-Video im Hintergrund

1. **Hintergrund** öffnen, YouTube-Link einfügen, **Abspielen**.
2. Das Video läuft **ohne Ton**, ohne Bedienelemente und in Endlosschleife hinter allen Fenstern.
3. **Abdunkeln** macht die Fenster besser lesbar, **Ausschnitt vergrößern** schneidet YouTube-Einblendungen am Rand ab.
4. In der Leiste erscheint **Video Pause**, damit du es schnell anhalten kannst.

Abgespielt wird über `youtube-nocookie.com` (erweiterter Datenschutzmodus). Werbung ist in eingebetteten Videos selten, lässt sich technisch aber nicht ganz ausschließen. Garantiert werbefrei ist eine **eigene Videodatei** (MP4/WebM), die du im selben Fenster auswählst.

Manche Kanäle verbieten das Einbetten. Dann erscheint ein Hinweis und du nimmst ein anderes Video.

### Wichtig: Die Seite muss über eine Webadresse laufen

YouTube spielt eingebettete Videos nicht ab, wenn die `index.html` direkt als Datei geöffnet wird (Fehler 153). Am einfachsten: **GitHub Pages** einschalten.

1. Im Repository auf **Settings** → **Pages**.
2. Bei *Source* „Deploy from a branch“ wählen, Branch **main**, Ordner **/ (root)**, **Save**.
3. Nach ein bis zwei Minuten ist die Tafel erreichbar unter
   `https://fabulousteaching.github.io/Classroomscreen/`

Auch das Mikrofon für den Lärm-Messer funktioniert nur über `https://`.

## Wo werden die Daten gespeichert?

Alles (Fenster, Aufgaben, Klassenlisten, Hintergrund) bleibt **nur im Browser des Geräts**, auf dem die Tafel läuft. Es wird nichts hochgeladen. Wechselst du den Rechner oder Browser, startest du dort mit einer leeren Tafel.

## Dateien

- `index.html`: die Seite
- `app.css`: Gestaltung
- `app.js`: alle Werkzeuge
- `lib/qrcode.js`: QR-Code-Erzeugung (MIT-Lizenz, Kazuhiko Arase)
