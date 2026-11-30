# Klassen-Tafel

Ein Classroom-Screen für den Unterricht, der ganz im Browser läuft. Er braucht kein Konto, keinen Server und keine Installation.

## Werkzeuge

Unten in der Leiste holst du Fenster auf die Tafel. Jedes Fenster kannst du an der Kopfzeile verschieben, an der Ecke unten rechts größer ziehen und mit dem X schließen. Die Schrift wächst mit der Fenstergröße mit.

| Werkzeug | Was es kann |
|---|---|
| **Aufgaben** | To-do-Liste für die Kinder: Überschrift und Aufgaben direkt anklicken und ändern, abhaken, umsortieren, löschen. Der Stift oben blendet die Eingabezeile aus. |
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

Rechts in der Leiste: **Design** (Hintergrund und Kacheln), **Anmelden**, **Klassen** (Namenslisten), **Vollbild** (auch Taste `F`) und **Ausblenden**.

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

Ohne Anmeldung bleibt alles (Fenster, Aufgaben, Klassenlisten, Design) **im Browser des Geräts**, auf dem die Tafel läuft.

Mit **Anmelden** (unten in der Leiste) meldest du dich mit deinem Google-Konto an. Dann wird die Tafel automatisch in deinem Konto gespeichert und ist an jedem Gerät wieder da. Ändert sich die Tafel auf einem Gerät, zieht ein anderes angemeldetes Gerät nach. Die Fenster werden an die Bildschirmgröße angepasst. Beim **Abmelden** wird die Tafel vom Gerät entfernt, damit an Schulcomputern nichts liegen bleibt. Eigene Hintergrund-Dateien (Video, Bild) bleiben auf dem Gerät, auf dem du sie gewählt hast.

## Login einrichten (einmalig, Firebase)

Der Login läuft über Google Firebase (kostenloser Spark-Tarif reicht).

1. Auf https://console.firebase.google.com **Projekt hinzufügen**, z. B. „classroomscreen“. Google Analytics kann aus bleiben.
2. **Build → Authentication → Get started → Sign-in method → Google** aktivieren, Support-E-Mail wählen, speichern.
3. **Authentication → Settings → Authorized domains → Add domain**: `classroomscreen.fabulousteaching.ch`
4. **Build → Firestore Database → Create database**: Standort **europe-west6 (Zürich)**, „Production mode“. Danach unter **Rules** den Inhalt der Datei [`firestore.rules`](firestore.rules) einfügen und **Publish**.
5. **Projekteinstellungen** (Zahnrad) → **Deine Apps** → Web-Symbol `</>` → App registrieren (Hosting nicht nötig). Die angezeigten Werte (`apiKey`, `authDomain`, `projectId` …) in [`firebase-config.js`](firebase-config.js) eintragen.

Die Werte in `firebase-config.js` sind nicht geheim. Geschützt sind die Daten durch die Firestore-Regeln: Jede Person kann nur ihre eigene Tafel lesen und schreiben.

Datenschutz: Mit dem Login liegen auch die Klassenlisten (Vornamen) in deinem Firebase-Projekt. Prüfe, ob das an deiner Schule erlaubt ist, oder trage nur Kürzel ein.

## Dateien

- `index.html`: die Seite
- `app.css`: Gestaltung
- `app.js`: alle Werkzeuge
- `firebase-config.js`: Zugangsdaten für den Login
- `firestore.rules`: Zugriffsregeln für die Firestore-Datenbank
- `lib/qrcode.js`: QR-Code-Erzeugung (MIT-Lizenz, Kazuhiko Arase)
- `lib/firebase/`: Firebase-SDK für den Login (Apache-2.0-Lizenz), wird nur geladen, wenn der Login eingerichtet ist
