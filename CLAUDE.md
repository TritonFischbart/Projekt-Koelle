# CLAUDE.md – Projekt Kölle

Notizen für zukünftige Claude-Sitzungen. Hier steht alles Wichtige, was in
früheren Gesprächen besprochen und entschieden wurde.

> ⚠️ Dieses Repository ist **öffentlich**. Hier niemals E-Mail-Adressen,
> Kalender-IDs, API-Schlüssel oder andere private Daten eintragen.

---

## Wer und was

- WG-Website für die Dreier-WG in **Köln**: **Jana, Jul und Lukas**.
- Auftraggeber ist **Lukas** (GitHub-Konto `TritonFischbart`). „Triton“ war ein
  früherer Platzhalter-Name – in der App heißt er **Lukas**.
- **Jul** heißt intern weiterhin `julian` (die ID bleibt, damit alte Daten passen).
- **Es wird keine neuen Mitbewohner geben** – eine Funktion zum Wechseln von Personen
  ist ausdrücklich nicht gewünscht.
- Live: **https://tritonfischbart.github.io/Projekt-Koelle/**
- GitHub-Projekt heißt **`Projekt-Koelle`** (GitHub erlaubt keine Umlaute; vorher stand dort
  automatisch `Projekt-K-lle`). Umbenannt am 1. Nov. 2026. Dadurch hat sich die
  Website-Adresse geändert – falls jemand noch die alte Adresse nutzt: App-Symbol löschen
  und neu anlegen. GitHub leitet den alten Projektnamen für Git und API weiter.
- Demo mit Beispieldaten (ohne Login, speichert nichts): an die Adresse `?demo` anhängen.

## Wie mit Lukas arbeiten

- **Immer auf Deutsch**, einfach und ohne Fachchinesisch erklären. Lukas ist
  Anfänger und kann nicht programmieren.
- Fachbegriffe kurz erklären (z. B. „Pull Request = Anfrage, die Änderungen zu übernehmen“).
- **Nach jeder fertigen und getesteten Änderung eine Pull Request nach `main`
  erstellen und sie selbst mergen** (Lukas hat das ausdrücklich so gewünscht).
  Danach den Link schicken und kurz sagen, dass es in ein paar Minuten online ist.
- Vor dem Weiterarbeiten prüfen, ob die letzte Pull Request schon gemergt ist.
  Wenn ja: Arbeitszweig neu von `main` starten. Wenn sie noch offen ist:
  weitere Commits auf denselben Zweig (die PR aktualisiert sich).
- Nach dem Merge dauert es ein paar Minuten, bis die Seite aktualisiert ist
  (GitHub-Pages-Cache). Tipp für Lukas: kurz warten oder privaten Tab nutzen.
- Lukas soll Dateien **nicht direkt auf GitHub bearbeiten**, während Claude
  arbeitet (gab schon mal einen README-Konflikt).
- Lukas schickt gern Screenshots, wenn er bei Google/Firebase-Einstellungen hängt.
  Die Oberflächen dort sind teils Englisch, teils Deutsch → beide Begriffe nennen.

## Technik

- **Reine statische Website**: HTML, CSS, JavaScript (ES-Module), **kein Build-Schritt**,
  keine Frameworks, kein npm. Ausnahme: der Versand-Dienst für Push-Nachrichten in `functions/`
  (Node 22, Firebase Cloud Functions v2, npm nur dort; Node 20 wird von Google abgeschaltet).
- **Hosting:** GitHub Pages aus `main`, Ordner `/ (root)`. Datei `.nojekyll` vorhanden.
- **Datenbank & Login:** Firebase, Projekt-ID `projekt-koelle`. Tarif **„Blaze“** (seit Nov. 2026,
  für Push-Nachrichten; Kreditkarte hinterlegt, Budget-Warnung 1 €, Kosten praktisch 0 €).
  - Firestore, Standort `europe-west3` (Frankfurt), Produktionsmodus.
  - Anmeldung: Google (Popup, bei Bedarf Redirect). Autorisierte Domain:
    `tritonfischbart.github.io`.
  - **Sicherheitsregeln:** Nur die drei WG-E-Mail-Adressen dürfen lesen/schreiben.
    Die echten Adressen stehen **nur in der Firebase-Konsole**; `firestore.rules`
    im Repo ist eine Vorlage mit Platzhaltern. Lukas' Google-Konto nutzt eine
    AOL-Adresse (funktioniert).
  - Firebase-SDK per CDN: `https://www.gstatic.com/firebasejs/10.12.2/…`
  - Die Firebase-Konfiguration in `js/firebase-config.js` ist nicht geheim.
- **Google Kalender:** gemeinsamer Kalender „WG Kölle“ (öffentlich freigegeben,
  mit Jana und Jul geteilt). Termine werden per Google Calendar API (API-Schlüssel,
  beschränkt auf `https://tritonfischbart.github.io/*` und die Calendar API) abgeholt.
  **Kalender-ID und API-Schlüssel stehen nur in Firestore** (`settings/kalender`),
  eingetragen über die App („Kalender verbinden“).

### Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst, Tabs, Dialoge (Ausgabe, Putz-Bereiche, Kalender, Einkaufs-Kategorie) |
| `css/style.css` | Design (rot-weiß, hell/dunkel, Handy & iPad) |
| `js/app.js` | Hauptprogramm: Anmeldung, Anzeige, Bedienung aller Bereiche |
| `js/config.js` | Personen (Reihenfolge/Farben), Ausgaben-Kategorien, Standard-Putzbereiche |
| `js/money.js` | Geld in Cent, Aufteilen, Kontostände, Ausgleichs-Vorschlag |
| `js/chores.js` | Putzplan: Wochen (ISO-KW, ab Montag), Häufigkeit, gerechte Verteilung, Symbole |
| `js/calendar.js` | Google-Termine abholen und nach Tagen gruppieren |
| `js/shopcats.js` | Einkaufs-Kategorien (Supermarkt-Reihenfolge) + automatische Zuordnung |
| `js/recurring.js` | Daueraufträge: welche Monate fällig sind |
| `js/stats.js` | Monatsübersicht der Ausgaben |
| `js/export.js` | Datensicherung (JSON) und Ausgaben-Tabelle (CSV für Excel) |
| `js/absences.js` | Urlaubs-Modus: wer wann weg ist |
| `js/images.js` | Bilder fürs Schwarze Brett auf dem Handy verkleinern |
| `js/invites.js` | „Wer hat Bock?“: Vorlagen, wann eine Aktion abläuft, Zeitangabe, Symbol raten |
| `js/notetext.js` | Schwarzes Brett: Aufzählungen erkennen/anzeigen, Liste beim Tippen fortsetzen |
| `js/tipps.js`, `data/wochentipps.json` | Wochentipps „Diese Woche in Ehrenfeld“ (Startseite) |
| `js/koelsch.js` | Geheimnis: Kölsche Weisheit des Tages (Tipp auf „Projekt Kölle“) |
| `js/places.js` | Orte: Google-Maps-Route (`mapsRouteUrl`), Orte in der Wohnung erkennen (`isHomePlace`, kein Link) |
| `js/radio.js` | WG-Radio: feste Sender (`DEFAULT_STATIONS`), Prüfung eigener Stream-/Playlist-Links |
| `js/sheets.js` | Bedienung wie in Apple-Apps: Fenster nach unten wegwischen (`enableSheetSwipe`, `closeSheet`), eigene Nachfrage (`askConfirm` statt `confirm()`), lange drücken = Menü (`enableLongPress`, `openActionMenu`) |
| `js/reminders.js` | „Ab und zu“: Haushalts-Erinnerungen alle X Monate (fällig?, Text „in 3 Wochen“, Vorlagen, Symbol) |
| `js/quicknotes.js` | „Kurz notiert“: welche Zettel sichtbar sind (7 Tage), „vor 5 Min.“ |
| `js/firebase.js` | Firebase-Anbindung (Backend), inkl. Push ein/aus |
| `firebase-messaging-sw.js` | Service Worker: zeigt Push-Nachrichten, wenn die App zu ist (Firebase-Werte doppelt eingetragen) |
| `functions/index.js` | Versand-Dienst: Auslöser (neue Aktion/Abstimmung/Ausgabe, Test) + stündlicher Lauf |
| `functions/logic.js` | Wer bekommt welche Nachricht, Texte (testbar: `node functions/test-logic.mjs`) |
| `functions/shared/` | Wird beim Bereitstellen aus `js/` kopiert (chores, absences, money, calendar, config, reminders) – nicht einchecken |
| `.github/workflows/deploy-functions.yml` | Stellt `functions/` bei Firebase bereit (braucht Secret `FIREBASE_SERVICE_ACCOUNT`) |
| `firebase.json`, `.firebaserc` | Firebase-Projekt-Einstellungen für die Bereitstellung |
| `js/demo.js` | Demo-Backend mit Beispieldaten (`?demo`) |
| `js/art.js` | Kölle-Grafiken: Skyline mit Himmel (`skylineArt`), Zeichnungen für leere Listen (`emptyArt`), Konfetti (`confetti`), Sprüche (`joot`) |
| `js/icons.js` | Gezeichnete Symbole (Lucide, ISC) statt Emojis: `icon()`, `pic()`, `startIcons()` – ersetzt Emojis in der Anzeige automatisch |
| `fonts/` | Schriften Archivo (Überschriften) und DM Sans (Text), selbst gehostet, OFL-Lizenz |
| `manifest.webmanifest`, `icons/` | Kölle-Wappen: `emblem.svg` (Kopfzeile, Intro), `logo.svg` (rote Kachel: Anmeldung, Browser-Tab), PNGs fürs App-Symbol; `skyline.svg` (Wasserzeichen); altes Wappen `icon.svg` (nur noch Vorlage für Zahnrad/Strahlen) |
| `tools/app-icon/` | `python3 tools/app-icon/emblem.py` erzeugt alle Wappen-SVGs, danach `node tools/app-icon/render.mjs` die PNGs – gehört nicht zur Website |
| `ANLEITUNG.md` | Einrichtungs-Anleitung für Lukas (Firebase, Pages, Kalender) |
| `tools/chatgpt-kontrolle.mjs`, `.mcp.json`, `.claude/settings.json` | ChatGPT-Gegenprüfung (Tool `ask_chatgpt`, siehe unten) – gehört nicht zur Website |

### Wichtige Regeln im Code

- **Versionsnummer `?v=N`**: Bei jeder Änderung an CSS/JS die Nummer überall
  erhöhen (in `index.html`, allen Imports in `js/app.js` und `js/demo.js`),
  sonst laden Handys alte Dateien. Aktuell: siehe `index.html`.
  Die Nummer wird unten unter „Infos“ angezeigt („Version N“) – so kann Lukas prüfen,
  ob sein Handy schon die neue Version hat.
- Beide Backends (`firebase.js`, `demo.js`) haben dieselben Funktionen:
  `onUser, login, logout, watch, add, update, remove, set, getWhere, settleAll, now, calendarWrite`
  (Demo zusätzlich `demoEvents`). Neue Funktionen in beiden ergänzen.
- Text-Knöpfe (`.link-btn`, z. B. „＋ Neu“, „Bearbeiten“) haben ein unsichtbares Polster (Padding + gleich
  großer negativer Rand), damit die Tippfläche ~41 px hoch ist, ohne dass sich das Aussehen ändert. Eigene
  `margin`-Regeln für einzelne Text-Knöpfe deshalb um 11 px (oben/unten) bzw. 8 px (seitlich) verringern
  (Operator, 16. Nov. 2026).
- Kleine runde Symbol-Knöpfe (`.icon-btn.small`, z. B. ✕ und Kategorie-Symbol im Einkauf, ✕ bei „Wer ist weg?“)
  sind sichtbar 30 px groß, haben aber per `::after` eine unsichtbar größere Tippfläche (ca. 36 × 42 px).
  Dafür braucht der Knopf `position: relative` (Operator, 21. Nov. 2026).
- Termine auf der Startseite (`.start-event`) haben dasselbe unsichtbare Polster (9 px innen, −6 px Rand).
  Einklappbare Überschriften in Karten sind `display: inline`; `foldButton` klebt den Pfeil per `.nowrap` ans letzte Wort.
- Texte aus der Datenbank immer mit `esc()` ausgeben (Schutz vor HTML-Einschleusung).
- Formulare liegen als `<dialog>` statisch in `index.html` – nicht in Bereiche
  rendern, die bei jeder Datenänderung neu gezeichnet werden (sonst gehen Eingaben verloren).

### Firestore-Sammlungen

| Sammlung | Inhalt |
|---|---|
| `members/{jana,julian,lukas}` | Wer welcher Person zugeordnet ist (`uid`, `email`) – beim ersten Login „Wer bist du?“; optional `paypal` (PayPal.me-Name) |
| `expenses` | Ausgaben: `description, amountCents, paidBy, splitAmong[], category, date, settlementId`, optional `shares {person: cent}`, `items [{name, cents, for[]}]` und `receipts` (Anzahl Kassenbon-Fotos) |
| `payments` | Abgehakte Überweisungen: `from, to, amountCents, date, settlementId` |
| `settlements` | Abrechnungen („Alles ausgeglichen“): `expenseCount, totalCents, createdAt` |
| `chores/{KW}_{bereich}` | Putzplan-Status pro Woche: `assignee, doneBy, doneAt` |
| `settings/putzplan` | In der App bearbeitete Putzbereiche (`areas[]`: `id, name, icon, details, every`) |
| `settings/kalender` | `calendarId`, `apiKey` |
| `shopping` | Einkaufsliste: `name, category, addedBy, doneBy, doneAt`, optional `amount`, `note` (Hinweis) |
| `favorites/{name}` | Wie oft etwas gekauft wurde + gemerkte Kategorie (Schnellauswahl), `boughtAt`/`boughtBy` = zuletzt besorgt (`set` überschreibt – Felder immer mitgeben!) |
| `reminders` | „Ab und zu“: `name, every (Monate 1/2/3/6/12), lastDone ("2026-12-10" oder null), lastBy, createdBy, updatedBy` |
| `recurring` | Daueraufträge: `description, amountCents, paidBy, splitAmong, category, dayOfMonth (1–28), lastBooked ("2026-11")` |
| `notes` | Schwarzes Brett: `title, text, pinned, order, createdBy, updatedBy` (ID wird in der App erzeugt) |
| `noteImages` | Bilder zu Notizen: `noteId, data` (JPEG als Data-URL, max. ~0,9 MB), `width, height` |
| `settings/backup` | Wann zuletzt gesichert wurde (`at`, `by`) |
| `settings/einkauf` | Eigene Reihenfolge der Einkaufs-Kategorien (`order[]`) |
| `absences` | Abwesenheiten: `person, from, to ("2026-11-10"), note, createdBy, updatedBy` |
| `invites` | „Wer hat Bock?“: `emoji, title, note, place?, at (ISO oder null = jetzt), kind (food/other), responses {person: yes/no}`, `ratings {person: 1–5}` |
| `quickNotes` | „Kurz notiert“ (Startseite): `text, createdBy, createdAt, updatedBy?` |
| `receiptImages` | Kassenbon-Fotos: `expenseId, data` (JPEG-Data-URL, ~≤ 250 KB), `width, height` – werden **nur bei Bedarf** geladen (`getWhere`) |
| `settings/radio` | WG-Radio: eigene Sender `stations[] {id, name, url}`, `playlistUrl` |
| `shoppingTrips/{person}` | „Ich geh jetzt einkaufen“: `person, at` (ISO-Zeit); gilt 2 Std., „Bin zurück“ löscht |
| `pushTokens/{token}` | Ein Gerät, das Nachrichten bekommt: `person, device` (ungültige räumt der Dienst auf) |
| `pushSettings/{person}` | Welche Nachrichtenarten eine Person will: `types {invites, polls, expenses, notes, absences, chores, calendar, waste, trips, reminders, shopping}` |
| `pushTests` | „Test-Nachricht senden“ – der Dienst schickt sie und löscht den Eintrag |
| `polls` | Abstimmungen: `question, options[], until?, time? ("19:30"), place?, votes {person: index}, closed, closedAt, closedBy` (Stimme per `votes.{person}` speichern) |

Ausgaben aus Daueraufträgen haben die feste ID `rec_{auftrag}_{monat}` und das Feld
`recurringId` – so wird auch bei zwei gleichzeitig geöffneten Handys nichts doppelt gebucht.
Einkäufe, die schon als Ausgabe eingetragen wurden, haben `expensed: true`.

## Funktionen und Entscheidungen

Die Einzelheiten stehen in [`docs/FUNKTIONEN.md`](docs/FUNKTIONEN.md) (seit 23. Dez. 2026 ausgelagert, damit
nicht jede Sitzung alles laden muss). **Vor jeder Änderung an einer Funktion den passenden Abschnitt dort lesen**,
nicht die ganze Datei: `grep -n "^### " docs/FUNKTIONEN.md` zeigt die Abschnitte mit Zeilennummer.
Neue Entscheidungen dort im passenden Abschnitt nachtragen, nicht hier.

Abschnitte: 🍏 Bedienung wie in Apple-Apps (Wunsch von Lukas, 10. Dez. 2026 – „professioneller“) · 📍 Orte und Uhrzeiten bei Terminen (Wunsch von Lukas, 10. Dez. 2026) · Allgemein · 💶 Ausgaben · 🛒 Einkauf · 🧹 Putzplan · 📝 Kurz notiert (Startseite, aus Ideen-Sammlung #15, 25. Nov. 2026) · 🗳️ Abstimmungen · 🙋 Wer hat Bock? (Idee von Lukas/Jana) · 🔔 Push-Nachrichten · 📌 Infos · 📅 Kalender · 📻 WG-Radio (#24, 25. Nov. 2026).

**Gilt immer, egal woran gearbeitet wird:**
- Farben Rot und Weiß, **kein Grün im Design** (Lukas' Personenfarbe bleibt grün). Bewusst eigenständig, nicht wie „Kreidezeit“ in Rot.
- **Keine Emojis in der Bedienung**; neue Emojis im Code in `js/icons.js` ergänzen.
- Nie `confirm()`/`alert()` verwenden, sondern `askConfirm` aus `js/sheets.js`.
- Hell/Dunkel wechselt automatisch mit dem Handy.
- Personen-Reihenfolge: Jana, Jul, Lukas.
- Nicht wieder einbauen: Putz-Statistik. Weitere Verbote stehen unten bei der Merkliste und in `docs/STAND.md`.

## 🎪 Wochentipps „Diese Woche in Ehrenfeld“ (seit 7. Nov. 2026, Wunsch von Lukas)

- Karte ganz unten auf der Startseite: Events, Konzerte, Partys, Märkte, Flohmärkte in Ehrenfeld
  (Umgebung ok, z. B. Neuehrenfeld/Bickendorf). Je Tipp: Emoji, Titel, Tag + Uhrzeit, Ort, kurzer Text,
  Link (Antippen öffnet die Quelle). Vergangene Tipps verschwinden von selbst; 4 sichtbar, „Alle … anzeigen“.
  Reihenfolge nach Datum; schon laufende Dauer-Veranstaltungen (Weihnachtsmarkt, Ausstellung) werden einsortiert,
  als begännen sie in 7 Tagen – sonst verdrängen sie die Termine dieser Woche (`upcomingTips`, 25. Nov. 2026).
  Die Karte ist **immer** sichtbar (Lukas' Wunsch); ohne aktuelle Tipps steht dort „neue kommen jeden Montag“.
- **Suche** (Wunsch von Lukas): Suchfeld + Schnell-Knöpfe (Flohmarkt, Konzert, Party, Theater, Markt,
  Familie, Kostenlos). Durchsucht Titel, Text, Ort, Uhrzeit und `tags`; verwandte Wörter zählen mit
  („Band“ findet Konzerte, „Trödel“ Flohmärkte – Liste `SYNONYMS` in `js/tipps.js`). Beim Tippen wird nur
  die Liste neu gezeichnet; beim Neuzeichnen der Startseite bleiben Fokus und Text im Suchfeld erhalten.
- Die automatische Runde lädt seit dem Umbau am 16.11.2026 zuverlässig hoch (holt sich das Repo per `add_repo`;
  geprüft am 26.11.2026: PR #64 vom 23.11. gemergt).
- Daten in **`data/wochentipps.json`** (`updated, from, to, tips[{emoji, title, date, dateTo?, time,
  place, text, url, tags[]}]`), geladen von `js/tipps.js` (ohne Cache). Leer/fehlend = Karte unsichtbar.
  `tags` (klein geschrieben) z. B. flohmarkt, konzert, band, party, karneval, theater, markt, kinder,
  kostenlos, ausstellung, fest.
- Eine **geplante Aufgabe** („Projekt Kölle – Wochentipps Ehrenfeld“, **montags 7:41 Uhr**) recherchiert
  jede Woche neu (Montag–Sonntag + nächstes Wochenende), ersetzt die Datei, PR + selbst mergen.
  Regeln: **nur echte Termine mit Quelle** (Veranstalter-, Stadt- oder Ticketseite), nichts erfinden,
  unsichere Angaben weglassen statt raten, 10–20 Tipps (wegen der Suche gern mehr), jeder mit `tags`,
  bunte Mischung, keine Werbung für Zweifelhaftes.

## 🔍 ChatGPT-Gegenprüfung (seit 25. Nov. 2026, Wunsch von Lukas)

Claude hat das Tool **`ask_chatgpt`** (MCP-Server `chatgpt` aus `.mcp.json`, Code in
`tools/chatgpt-kontrolle.mjs`, ohne npm). Damit holt Claude eine zweite Meinung von ChatGPT ein.

- **Wann nutzen:** Nach **größeren** Änderungen, bevor die Pull Request gemergt wird – vor allem bei
  neuen Funktionen, Geld-Logik (`money.js`), Putzplan-Verteilung, Push-Dienst (`functions/`),
  Datenbank-Feldern und allem, was alte Daten betrifft. Bei kleinen Text-/Design-Änderungen nicht
  nötig (kostet Lukas jedes Mal ein paar Cent).
- **Wie:** Den Diff bzw. die betroffenen Code-Stellen als `context` mitschicken und konkret fragen
  (z. B. „Findest du Bugs oder Randfälle?“). ChatGPT kennt weder das Gespräch noch das Repo.
- **Nie mitschicken:** API-Schlüssel, E-Mail-Adressen, Kalender-ID, Inhalte aus der Datenbank.
- **Einwände kritisch prüfen**, nicht blind übernehmen – ChatGPT kann sich irren. Was übernommen
  wurde, in der PR-Beschreibung kurz erwähnen („ChatGPT-Prüfung: …“).
- **Wenn das Tool fehlt oder einen Fehler meldet** (z. B. kein Guthaben): normal weiterarbeiten und
  Lukas den Fehler in einem Satz nennen. Nicht deswegen die Arbeit abbrechen.
- **Einrichtung (nur in Lukas' Claude-Code-Umgebung, nie im Repo!):** Der OpenAI-API-Schlüssel ist als
  **Network Secret** der Cloud-Umgebung hinterlegt (Website `api.openai.com`, Kopfzeile `Authorization`,
  Präfix `Bearer`). Der Proxy hängt ihn an Anfragen an – im Code steht kein Schlüssel. Modell
  `gpt-6.2-sol`, änderbar über die Umgebungsvariable `OPENAI_MODEL`. Guthaben: platform.openai.com
  → Billing.

## 🧰 Modellwahl und Werkzeuge (seit 27. Nov. 2026, Wunsch von Lukas)

**Modellwahl – Limit sparen, ohne Qualität zu verlieren.** Lukas weiß vorher oft nicht, welches Modell passt;
Claude entscheidet das und sagt es ihm zu Beginn in einem Satz.
- **Starkes Modell (Opus) nur für Denkarbeit:** Planung, Logik-Umbauten, alles mit gespeicherten Daten,
  Sicherheitsregeln, Fehlersuche bei unklaren Bugs, und die Abschlussprüfung vor dem Merge.
- **Routine an Helfer mit kleinerem Modell abgeben** (Unter-Agent mit `model: "sonnet"`, für reines Suchen/Lesen
  `"haiku"`): Texte, Farben/CSS, kleine klare Fehler, Doku/STAND nachführen, Recherche, Tests laufen lassen,
  Screenshots prüfen. Das Ergebnis prüft das Hauptmodell kurz, bevor es übernommen wird.
- Arbeitet Lukas selbst mit Sonnet an etwas, das Denkarbeit braucht: kurz darauf hinweisen („Dafür lieber Opus“).
- Bei langen Sitzungen mit Themenwechsel: vorschlagen, eine neue Sitzung zu starten (spart Limit).
- **Opus als Berater (`/advisor`, seit 21. Dez. 2026):** In `.claude/settings.json` ist `"advisorModel": "opus"` gesetzt. Arbeitet die Sitzung mit Sonnet, fragt Claude an wichtigen Stellen (Plan, wiederkehrender Fehler, Abschlussprüfung) selbst Opus um Rat. Für Routine-Sitzungen daher Sonnet als Hauptmodell empfehlen; Opus als Hauptmodell bleibt für echte Denkarbeit. Ausschalten: `/advisor off`.

**Werkzeuge** (offizielle Plugins von Anthropic, einmal pro Konto installieren – Lukas tippt den Befehl in
Claude Code, Claude erklärt Schritt für Schritt):
- `/plugin install claude-code-setup@claude-plugins-official` – analysiert das Projekt und empfiehlt passende
  Hooks, Skills, MCP-Server und Unter-Agenten. Einmal laufen lassen, Vorschläge mit Lukas durchgehen,
  nur Sinnvolles übernehmen und hier festhalten.
- **Claude Security** (offizielles Plugin `claude-security`): Sicherheits-Scan des Repos oder eines PR-Diffs.
  Vor größeren Veröffentlichungen und nach Änderungen an Login, Regeln oder Datenfeldern nutzen.

**Bewusst NICHT nutzen** (geprüft 27. Nov. 2026): automatische Umleitung auf „Gratis-KI-Anbieter“ bei vollem Limit
(Code und Daten gingen an unbekannte Anbieter, schlechtere Qualität); Werkzeuge, die gesperrte Plattformen
(Instagram, X, LinkedIn) ohne offizielle Schnittstelle auslesen (verstößt gegen deren Regeln, Konto-Sperre droht);
Zusatz-Gedächtnis-Plugins (CLAUDE.md/STAND.md reichen); „Caveman“-Kurzsprache (Lukas braucht einfache, vollständige
Erklärungen; gemessene Ersparnis deutlich kleiner als beworben).

## 🤖 Wartungs-Operator (seit 7. Nov. 2026, Wunsch von Lukas)

Lukas möchte, dass die App regelmäßig von selbst geprüft und verbessert wird. Er hat erlaubt,
**Verbesserungen ohne Rückfrage** zu machen, will aber **immer informiert** werden.
Eine geplante Aufgabe („Projekt Kölle – wöchentlicher Wartungs-Operator“, **samstags 10:23 Uhr**,
Push-Mitteilung an Lukas am Ende; Berichte im Issue #55) startet dafür jede Woche eine neue
Claude-Sitzung (Operator), die so arbeitet:

1. **Prüfen** (gern mit Unter-Agenten als Helfer, z. B. ein „Tester“ und ein „Bedienbarkeits-Prüfer“):
   - Demo-Modus mit Playwright auf iPhone- und iPad-Größe, hell und dunkel: jeden Bereich öffnen,
     jedes Formular ausprobieren, auf Fehler in der Konsole und zu breite Seiten achten.
   - Bedienbarkeit: Lässt sich alles, was man einträgt, auch **bearbeiten und löschen**? Sind Knöpfe groß
     genug (mind. ~40 px)? Sind Texte einfach und auf Deutsch? Passt alles ins Rot-Weiß-Design?
   - `node functions/test-logic.mjs` (vorher `js`-Dateien nach `functions/shared/` kopieren).
   - GitHub-Action „Push-Nachrichten prüfen“ starten und das Protokoll lesen (Fehler? Zeitplan da?).
2. **Verbessern – ohne Rückfrage erlaubt:** Fehler beheben; Layout, Grafik, Bedienbarkeit,
   Nutzerfreundlichkeit, Barrierefreiheit; fehlende Bearbeiten-/Löschen-Möglichkeiten; kleine
   Textverbesserungen. Höchstens ~3 Änderungen pro Runde, jede im Demo-Modus getestet,
   Versionsnummer erhöhen, Pull Request erstellen und selbst mergen, docs/FUNKTIONEN.md nachführen.
3. **Nicht ohne Lukas:** neue große Funktionen, Funktionen entfernen, alte Daten unbrauchbar machen,
   alles unter „Ausdrücklich nicht gewünscht“, Firebase-/Google-Einstellungen, Sicherheitsregeln,
   Kosten, Geheimnisse, mehr/andere Push-Nachrichten. Solche Ideen nur **vorschlagen**.
4. **Berichten:** Im GitHub-Issue „🤖 Wartungsberichte“ einen Kommentar auf Deutsch, einfach erklärt:
   was geprüft wurde, was geändert wurde (mit PR-Links), was gefunden aber nicht geändert wurde
   (Vorschläge für Lukas). Auch wenn nichts zu tun war („Alles in Ordnung“).

## 🔁 Übergabe an die nächste Sitzung (Stand 26. Nov. 2026)

- **Erledigt: Automatische Runden laden wieder hoch.** Seit 16. Nov. 2026 holen sich „Wochentipps Ehrenfeld“
  (Mo 7:41) und „Wartungs-Operator“ (Sa 10:23) das Repo zu Beginn selbst per `add_repo` (steht im Prompt der
  geplanten Aufgabe). Geprüft am 26. Nov. 2026: Wochentipps-PR #64 (23.11.) gemergt, Wartungsberichte vom 16. und
  21.11. in Issue #55. Gleiches gilt für die Kreidezeit-Aufgaben (Boulder-App, PR #83 vom 22.11.).
  Falls es wieder scheitert (403 „not in this session's authorized repository set“): zuerst prüfen, ob der
  `add_repo`-Schritt im Prompt noch steht.
- GitHub-Konto war 7.–12. Nov. von GitHubs Missbrauchs-Erkennung gesperrt (Support-Ticket 4968104,
  aufgehoben). Danach musste Claude neu mit GitHub verbunden werden.

## Merkliste / To-do für später (noch nicht gebaut)

> **Aktuelle Aufgabenliste mit Prioritäten: `docs/STAND.md`** (erledigt / braucht Lukas / kann Claude / Vorschläge).
> Bitte bei jeder Sitzung dort nachführen.

> Die Aufgaben stehen auch als **GitHub-Issues** im Projekt (Reiter „Issues“):
> #14 Müllabfuhr: 2027 erledigt (26.11.2026) – Papier + Gelbe Tonne als ganztägige Termine „🔵 Papiertonne“/„🟡 Gelbe Tonne“
> im Google-Kalender, per Google-Kalender-Anbindung von Claude eingetragen. Daten aus der AWB-API (`awbkoeln.de/api/streets` →
> `street_code`, dann `/api/calendar?...&start_year=…`); awbkoeln.de ist aus der Cloud-Umgebung evtl. gesperrt. Adresse steht
> **nicht** im Repo (öffentlich) – nur im Projekt-Gedächtnis. Restmüll/Bio liefert die API für die Adresse nicht.
> #11 Termine eintragen: am 26.11.2026 von Jana und Jul erfolgreich getestet, Issue geschlossen.
> Gebaut am 25. Nov. 2026 (Test durch Lukas ausstehend): #13 Kassenbon-Fotos · #15 Ideen-Sammlung · #24 WG-Radio.
> Wenn etwas davon erledigt ist, das Issue schließen und hier austragen.

- ~~**Termine direkt in der App eintragen** (#11)~~: gebaut 25. Nov. 2026, von allen dreien getestet (26. Nov.).

- ~~**Push-Nachrichten** (#12)~~ – erledigt am 1. Nov. 2026: bereitgestellt, Test-Nachricht auf
  Lukas' Handy kam an. Rückmeldungen zum Verhalten (Uhrzeiten, Menge) noch einplanen. Das Dienstkonto `github-deploy` braucht die Rollen
  Editor, Project IAM Admin, Cloud Functions Admin und **Cloud Run Admin** (sonst scheitert „set invoker“
  beim stündlichen Job und der Zeitplan wird nie angelegt – war am 2. Nov. 2026 der Grund, warum keine
  Erinnerungen kamen); die Cloud Billing API muss an sein. Die Bereitstellung prüft am Ende, ob der
  Zeitplan existiert. Jede Bereitstellung schreibt `functions/deploy-stamp.txt` (nicht eingecheckt), damit
  firebase-tools nichts als „unverändert“ überspringt (`FUNCTIONS_DEPLOY_UNCHANGED` hat nicht gewirkt).
  Beim allerersten Bereitstellen kam „Eventarc Service Agent“ – das löst sich nach ein paar Minuten von selbst.
- ~~**Kassenbon-Fotos** (#13)~~ – gebaut 25. Nov. 2026 (in Firestore statt Storage, siehe Ausgaben).
- ~~**WG-Radio** (#24)~~ – gebaut 25. Nov. 2026 (Kölner/NRW-Sender + eigene Sender + Playlist-Link).
- ~~**Müllabfuhr-Termine** (#14)~~ – 2027 eingetragen (Papier, Gelbe Tonne). Ende 2027 für 2028 wiederholen.
- ~~Test mit Jana und Jul (#10)~~ – erledigt am 1. Nov. 2026: Anmeldung bei allen dreien klappt.
- ~~**Ideen-Sammlung** (#15)~~: „Ich geh jetzt einkaufen“, „Kurz notiert“ (Schnell-Notizen) und „Wie war's?“
  (Bewertung für den WG-Abend) – alle gebaut am 25. Nov. 2026.
- **Ausdrücklich nicht gewünscht** (nicht bauen): Erinnerung an offene Schulden,
  mehrere Einkaufslisten, Frist bei Abstimmungen.

## Testen

- Diese Cloud-Umgebung erreicht **Firebase, Google-APIs und github.io nicht** →
  echte Verbindung kann nur Lukas testen. Immer im **Demo-Modus** testen:
  `python3 -m http.server 8123` im Projektordner, dann mit Playwright
  `http://localhost:8123/?demo` auf iPhone- und iPad-Größe öffnen.
- Reine Logik (`money.js`, `chores.js`, `calendar.js`, `shopcats.js`) lässt sich
  direkt mit Node testen. Push-Logik: `js`-Dateien nach `functions/shared/` kopieren, dann
  `node functions/test-logic.mjs`. Den Versand selbst kann nur Lukas auf dem Handy testen.
- Prüfen, dass die Seite auf Handy-Breite nicht breiter als der Bildschirm wird.
