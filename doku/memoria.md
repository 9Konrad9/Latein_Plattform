# Memory.html - Memoria

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- **Memory.html** – **Memoria** (Oktober 2026), zu zweit an EINEM Gerät: das ruhige
  Gegenstück zur Fliegenklatsche. Verdeckte Karten, je ein Paar aus lateinischem Wort und
  deutscher Bedeutung; wer ein Paar aufdeckt, ist noch einmal dran. 16 oder 24 Karten.
  - **Kein Vokabelkasten** (Entscheidung des Fachlehrers). Ein Fehlgriff heißt meist „ich
    habe vergessen, wo die Karte lag", nicht „ich kenne das Wort nicht" – der Leitner-Kasten
    würde Gedächtnis mit Wortschatz verwechseln. Dazu spielen zwei am selben Gerät, und
    niemand soll für den Fehlgriff der anderen Person haften (dasselbe Argument wie bei
    Bomba). `progress.js` wird deshalb gar nicht erst eingebunden.
  - **Nur Wörter mit EINDEUTIGER Bedeutung**, sonst gäbe es zwei Karten, die beide passen,
    und das Paar wäre nicht zu entscheiden. Die Siebung steht seit jetzt in `bedeutung.js`
    als `LudiBedeutung.eindeutigerTopf()` – sie stand inline im Bingo, und Memoria braucht
    genau dieselbe. Der Umzug ist mit `latein-tests/topf-goldstand.js` abgesichert: 85
    Lektionsauswahlen, 22 576 Einträge, Zeichen für Zeichen gleich (Gegenprobe vorweg – ein
    geändertes Zeichen wird gefunden).
  - **8 Paare gehen in 40 von 43 Einzellektionen** (gemessen). Zu klein sind nur Caesar 4
    bis 6, die ohnehin zwei bis sechs Wörter haben. Eine zu kleine Auswahl wird **vorher**
    abgelehnt, nicht mittendrin – dasselbe Muster wie `startDefense()` im Kastell.
  - **Das Feld füllt seine Hülle ganz, Spalten UND Zeilen werden gesetzt.** Beides ist
    nötig: Ein Grid mit `1fr`-Spalten in einem zentrierten Flexkasten hat keine
    Breitenbasis und schrumpft auf den Inhalt; mit `aspect-ratio` an den Karten fiel alles
    zu einem Klumpen von rund 70 × 60 px in der Bildmitte zusammen. **Im Browser gesehen,
    nicht gerechnet** – der Test war grün, weil er die Spiellogik prüft und kein Layout
    (jsdom hat keines).
  - Gemessene Kontraste: offene Karte **6,99**, gefundene Karte (Deckkraft 0,72) **5,48**,
    Rückseite **6,08**. Die Rückseite stand zuerst bei 2,55 (Gold auf Porphyr) und damit
    unter den 3,0, die selbst große Schrift braucht; jetzt Marmorcreme – dieselbe Farbe,
    die die Porphyr-Knöpfe ohnehin benutzen.
