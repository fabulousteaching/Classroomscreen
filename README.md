# Klassen-Tafel

Ein Classroom-Screen für den Unterricht, der ganz im Browser läuft. Er braucht kein Konto, keinen Server und keine Installation.

## Werkzeuge

Unten in der Leiste holst du Fenster auf die Tafel. Jedes Fenster kannst du an der Kopfzeile verschieben, an der Ecke unten rechts größer ziehen und mit dem X schließen. Die Schrift wächst mit der Fenstergröße mit.

| Werkzeug | Was es kann |
|---|---|
| **Aufgaben** | To-do-Liste für die Kinder: Überschrift und Aufgaben direkt anklicken und ändern, abhaken, umsortieren, löschen. Der Stift oben blendet die Eingabezeile aus. |
| **Stundenplan** | Heute mit Zeiten, Fach und einer Spalte „Was machen wir?“, dazu eine Wochenansicht. Mehr dazu unten. |
| **Timer** | Countdown mit Vorgaben (1 bis 20 min), ±1 Minute, Gong am Ende. Auf die Zahl klicken, um eine Zeit einzutippen (z. B. `7` oder `2:30`). |
| **Stoppuhr** | Mit Zehntelsekunden. |
| **Uhr** | Sieben Designs über das Regler-Symbol oben: Auto (passend zum Hintergrund), Digital, Klappzahlen, Ring, Zeiger klassisch, Zeiger modern und In Worten („Es ist Viertel nach zehn“). |
| **Zufall** | Zieht einen Namen aus der Klassenliste, auf Wunsch ohne Wiederholung. |
| **Gruppen** | Teilt die Klasse zufällig auf: nach Anzahl Gruppen oder Personen pro Gruppe. |
| **Ampel** | Rot, Gelb, Grün per Klick. |
| **Lärm** | Lautstärke-Messer über das Mikrofon, mit Gesicht, Grenze und Zähler. |
| **Symbole** | Arbeitsform anzeigen: Einzel-, Partner-, Gruppenarbeit, Leise arbeiten, Flüstern, Melden, Augen nach vorne, Pause. |
| **Würfel** | 1 bis 6 Würfel mit Summe. |
| **Text** | Notizzettel, die Schrift passt sich der Größe an. Farbe über das Kreis-Symbol: Gelb, Weiß, Blau, Rosa, Grün oder wie die anderen Kacheln. |
| **Zeichnen** | Tafel zum Malen in fünf Farben, mit Radierer und Rückgängig. Papier blanko, kariert oder liniert. |
| **QR-Code** | Link eingeben, die Kinder scannen ihn mit dem Tablet. |

Rechts in der Leiste: **Meine To-dos**, **Design** (Hintergrund und Kacheln), **Klassen** (Namenslisten), **Vollbild** (auch Taste `F`) und **Ausblenden**.

## Stundenplan

Der Stundenplan ist mit deinem Plan der 5. Klasse vorausgefüllt (Zeiten, Fächer, Halbklassen am Freitag, Hallen H1/H2).

- **Heute**: jede Lektion mit Zeit, Fach und einem Feld „Was machen wir?“. Das Feld anklicken und hineinschreiben. Der Text gilt nur für diesen Tag. Die laufende Lektion ist hervorgehoben, vergangene sind blasser. Mit ‹ › blätterst du zum vorigen oder nächsten Schultag.
- **Fach wählen**: Ein leeres Feld (+) oder ein Fach anklicken. Dann wählst du, ob die Änderung **nur für diesen Tag** gilt (z. B. Ausfall oder Stellvertretung) oder **jede Woche**. Dazu gibt es „Halbklassen“ für zwei Fächer gleichzeitig, einen Zusatz wie „H1“ und die violette Markierung.
- **Woche**: Das Raster-Symbol oben wechselt zur Wochenansicht Montag bis Freitag. Ein Klick auf ein Feld ändert den Wochenplan.
- **Bearbeiten**: Das Regler-Symbol öffnet Titel, Lektionszeiten, Pausen und die Fächerliste mit Farben und Kurzformen.

Der Stundenplan wird mit der Tafel gespeichert. Schließt du das Fenster, bleibt er erhalten.

## Meine To-dos (nur für dich)

Eine eigene Liste für die Lehrperson, getrennt von den Aufgaben der Klasse. Sie liegt nicht auf der Tafel, sondern in einer Seitenleiste:

- Öffnen und schließen über **Meine To-dos** in der Leiste oder mit der Taste **L**. `Esc` schließt sie auch.
- Beim Laden der Seite ist die Liste immer zu. Die Zahl am Symbol zeigt, wie viele Einträge offen sind.
- Einträge anklicken zum Ändern, abhaken, mit dem Stern als wichtig markieren, verschieben oder löschen.
- **Sichtschutz** (Augen-Symbol): Die Einträge sind verwischt und werden erst lesbar, wenn du mit der Maus darüberfährst. So kannst du die Liste offen lassen, auch wenn projiziert wird.

## YouTube-Video im Hintergrund

1. **Design** öffnen, Reiter **Hintergrund**, YouTube-Link einfügen, **Abspielen**.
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

## Kacheln anpassen

Unter **Design** → **Kacheln** stellst du ein:

- **Transparenz**: wie stark der Hintergrund durch die Kacheln scheint (0 bis 80 %), auf Wunsch weichgezeichnet.
- **Kachelfarbe** und **Schriftfarbe**: Weiß, Grau, Graphit, Schwarz oder eine eigene Farbe.

Standard ist **Auto**: Kachel- und Schriftfarbe werden aus dem Hintergrund berechnet. Bei eigenen Bildern und Videos werden die Farben aus dem Bild selbst gelesen. Wechselst du den Hintergrund, passen sich die Kacheln an, und die Uhr auf „Auto“ wählt ein passendes Design.

## Wo werden die Daten gespeichert?

Alles (Fenster, Aufgaben, Klassenlisten, Hintergrund) bleibt **nur im Browser des Geräts**, auf dem die Tafel läuft. Es wird nichts hochgeladen. Wechselst du den Rechner oder Browser, startest du dort mit einer leeren Tafel.

## Dateien

- `index.html`: die Seite
- `app.css`: Gestaltung
- `app.js`: alle Werkzeuge
- `lib/qrcode.js`: QR-Code-Erzeugung (MIT-Lizenz, Kazuhiko Arase)
