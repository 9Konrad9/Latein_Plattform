# Kleine geteilte Module

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- `progress.js` – Leitner-System (`LudiProgress.recordVocabAttempt`) und Achievement-Logik
  … sowie `weightedPick(pool)`, die Auswahl der nächsten Vokabel. **Sie sperrt die zuletzt
  gezogenen Wörter** (ein Drittel des Topfes, höchstens vier), solange danach genug übrig
  bleibt. Grund: In Lektion 1 gibt es für Issa nur zehn Wörter, und ohne Sperre wiederholte
  sich das Wort gemessen in 10 % der Runden **sofort** – nach ein paar richtigen Antworten
  sogar in 13 %, weil die Gewichtung die gekonnten Wörter herausnimmt und der Rest enger
  wird. Aus dem Unterricht gemeldet, nicht vermutet.
  Die **Schieflage selbst bleibt** und soll bleiben: Was noch nicht sitzt, kommt häufiger
  dran – das ist der Kasten. `test-auswahl.js` prüft beides, die fehlenden Wiederholungen
  und die erhaltene Gewichtung; ohne die zweite Probe könnte die Sperre die Gewichtung
  unbemerkt einebnen.
  **Seit November 2026 gibt es ZWEI Zieher**: `weightedPick` (mit Kasten) und
  **`zieheOhneKasten`** (ohne). Die Sperre selbst steht deshalb in `_ohneZuletzt()` und
  `_merken()` – einmal, nicht zweimal, sonst läuft sie auseinander. Warum es den zweiten
  braucht, steht in `duell.md`.
  (`LudiProgress.recordCategoryAttempt`, `getAchievementOverview`). Speichert in `localStorage`.
- `fehlerbanner.js` – **auf JEDER der 20 Seiten, und als erstes Skript** (Oktober 2026).
  Fängt `error` und `unhandledrejection` ab und zeigt die Meldung samt Zeilennummer in
  einem roten Band oben, mit der Bitte, den Text der Lehrkraft zu zeigen.
  **Wozu:** Aus dem Unterricht kommt sonst „bei Issa kommen Fehler" – damit lässt sich
  nicht suchen. Mit Banner kam der `keys`-Absturz als Meldung MIT ZEILENNUMMER herein,
  fotografiert von einer Schülerin. Das war der Unterschied zwischen „irgendwo" und
  „Zeile 612".
  - **Als erstes Skript eingebunden**, vor `vocabulary.js` und den Engines – sonst fängt
    er deren Fehler nicht, und gerade die sind die interessanten. `test-fehlerbanner.js`
    prüft das.
  - **Er legt sein Element selbst an.** Müsste jede Seite einen Platz dafür vorsehen,
    würde der beim nächsten Umbau vergessen. Er hängt am `body` und liegt `fixed` oben:
    Ein `filter` auf einem Vorfahren machte daraus ein `absolute` (siehe das Pergament in
    IssaJump), deshalb bewusst direkt am Körper.
  - **`unhandledrejection` gehört dazu**: Eine abgelehnte Promise löst kein `error` aus
    und bliebe sonst völlig unsichtbar.
  - **Warum ein Modul:** Den Banner gab es zweimal – in IssaJump und in Scrīnium – und die
    beiden waren schon auseinandergelaufen: verschiedene Element-Kennungen (`error-banner`
    gegen `fehler-banner`), verschiedene Mechanismen (`addEventListener` gegen
    `window.onerror`), verschiedenes Verhalten (Liste mit Zähler gegen nur die erste
    Meldung), und Scrīnium saß unten mit `safe-area-insets`, IssaJump oben ohne. Die 17
    übrigen Seiten hätten eine dritte Fassung bekommen.
  - Geprüft wird am VERHALTEN: Fehler auslösen, dann muss die Meldung im Dokument stehen.
    Eine Suche nach `addEventListener('error'` bliebe auch dann grün, wenn der Banner nie
    erscheint. `gegenprobe-fehlerbanner.js` baut sechs Defekte ein und findet alle.
- `zoomsperre.js` – gegen das Aufziehen, **nur in den acht Vollbildspielen** (Oktober 2026).
  Fängt `gesturestart`/`gesturechange`/`gestureend` ab und setzt `touch-action: manipulation`.
  - **NUR in Spielfelder einbinden.** Auf einer Textseite wäre eine Zoomsperre ein Schaden –
    wer schlecht sieht, muss heranholen können. Die Einbindung IST die Zustimmung; es gibt
    keine Automatik, die sich über alle Seiten legt.
  - **Woran man ein Spielfeld erkennt:** `html`/`body` haben `height: 100vh` und
    `overflow: hidden` – die Seite füllt den Schirm genau einmal, scrollt nicht, es gibt
    nichts heranzuholen. Das ist zugleich die Begründung dafür, dass die Sperre dort
    vertretbar ist. **`test-zoomsperre.js` LEITET die Liste daraus ab**, statt sie noch
    einmal hinzuschreiben, und prüft beide Richtungen: jedes Spielfeld hat sie, keine
    andere Seite hat sie.
  - **Beide Hälften sind nötig.** Die `gesture`-Ereignisse sind Safari-eigen (und Safari
    ist das Ziel), auf Android greifen sie nicht; dort nimmt `touch-action: manipulation`
    wenigstens das Doppeltippen. `user-scalable=no` hilft bei beidem nicht – **iOS ignoriert
    es seit Version 10** und es steht trotzdem in fast jeder Datei des Projekts.
  - **NICHT im Modul:** dass ein Spiel beim Aufziehen falsch misst. Das betrifft nur das
    Duell – als einziges rechnet es seine Höhe selbst aus –, und die Regel dafür
    (`vv.scale > 1.01`: nicht messen) steht dort, wo gemessen wird.
  - Dabei gefundener Testfehler, der leicht wiederkommt: Die Probe „Duells Messschutz ist
    noch da" suchte im Quelltext nach `vv.scale > 1.01` – und blieb an dem **Kommentar**
    hängen, der genau diesen Schutz erklärt. Der Schutz war ausgebaut, der Test grün.
    Kommentare müssen vor solchen Proben raus; derselbe Fehler steckte in
    `test-silentium.js` bei der Suche nach `MediaRecorder`.
- `achievementToast.js` – Popup-Benachrichtigung bei neu freigeschalteten Achievements.
- **`review.js` IST IM DEZEMBER 2026 WEGGEFALLEN.** Es führte Buch über eine zweite
  Runde IM Spiel: was aussteht, wie weit sie ist, wie viel beim zweiten Mal saß, und die
  Regel, dass sie sich nicht selbst füttern darf. Seit es nur noch EINE
  Wiederholungsrunde gibt – das Quiz in `nacharbeit.js` – ist davon nichts übrig:
  `merken` war ein `push` in ein Array. **Ein Modul, dessen Grund weggefallen ist,
  bleibt sonst als Attrappe stehen und sieht aus, als wäre dort noch etwas geregelt.**
  Die Buchführung der laufenden Runde (`zuruecksetzen`, `merken`, `anzahl`) steht jetzt
  in `nacharbeit.js`.
