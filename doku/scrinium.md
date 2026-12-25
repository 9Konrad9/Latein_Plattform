# Scrinium.html - Kasusformen einsortieren

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- **Scrinium.html** – **Kasusformen einsortieren** (Oktober 2026). Schriftrollen landen auf
  einem Pult, jede trägt eine Nomenform und darunter das Lemma wie im Vokabelheft
  (*patribus* / *pater, patris m.*). Sie gehören ins Fach ihres Kasus – gezogen oder
  getippt. Ist das Pult voll, ist Schluss. Nutzt `formen.js`.
  - **Der Name ist NEU VERGEBEN.** `Tabularium.html` gab es schon einmal (ein Genitiv-Spiel
    mit Besitzurkunden) und steht unten in der Liste der bewusst gelöschten Dateien. Damit
    niemand denkt, das alte Spiel sei zurück, heißt dieses *scrīnium* – die römische
    Buchkapsel, in der Schriftrollen standen.
  - **Die Mehrdeutigkeit ist der Lerngegenstand, nicht der Störfall.** Gemessen über den
    ganzen Wortschatz hat eine Nomenform in **64 % der Fälle genau einen Kasus, in 32 %
    zwei**; die Zweideutigkeit verteilt sich auf fünf Muster, allen voran Dativ+Ablativ
    (232 Formen bis L20) und Nominativ+Akkusativ (140). **Beide Fächer gelten**, und die
    Rückmeldung nennt die zweite Lesart: „Richtig – und auch Ablativ." So lernt man sie beim
    Richtigliegen, nicht beim Scheitern.
  - **DAS PERGAMENT TRÄGT SEIT NOVEMBER 2026 KEINEN LÄNGENSTRICH MEHR** (siehe die
    Quantitätsregel bei `formen.js`). Gruppiert wird nach dem SCHRIFTBILD: „statua" ist EIN
    Pergament und gehört in den Nominativ UND in den Ablativ – genau wie „filiae" in
    Genitiv, Dativ und Nominativ Plural gehört. Gemessen bis L12: **35 Formen** gelten
    jetzt für beide Fächer, **kein einziges Pergament** trägt noch ein Makron.
    **Die Obergrenze steigt dadurch von drei auf VIER Fächer** – aber erst ab der
    u-Deklination (L26): *exercitus* ist Nom Sg, Gen Sg, Nom Pl und Akk Pl, das sind 12 von
    1806 Formen bis L31. Bis L12 bleibt es bei drei. `test-scrinium.js` prüft BEIDE Spannen:
    bis L12 wäre eine Vier ein Fehler, ab L31 ihr Fehlen.
    Nebenwirkung, die man kennen muss: Der Anteil mehrdeutiger Formen steigt von 32 % auf
    rund 43 %, die Trophäe *Doppelblick* wird also leichter. Das ist die harmlose Richtung
    („nach unten rücken, nie nach oben") und bleibt so.
    Daraus folgt auch, warum das Spiel **ohne Satz** auskommt: Im Satz wäre der Kasus
    eindeutig, aber dann übt man Syntax. Hier geht es um die Form allein – deshalb steht das
    Lemma dabei, sonst wäre *servīs* nicht entscheidbar (es könnte von *servāre* kommen).
  - **Die Fächer stehen in der SCHULREIHENFOLGE** (Nom–Gen–Dat–Akk–Abl) und nur so viele,
    wie die Lektionsauswahl kennt: zwei bis L5, drei ab L6, vier ab L7, fünf ab L9.
    `NounEngine.getKnownCases` liefert die Reihenfolge der EINFÜHRUNG (nom, akk, gen, abl,
    dat) – wer die übernimmt, hängt ein Regal auf, das keine Klasse aufsagt. Die
    Schwierigkeitskurve kommt damit umsonst aus dem Lehrgang: In L1 ist noch **jede** Form
    eindeutig.
  - **Gewichtet wird das PHÄNOMEN, nicht das Lemma** (Entscheidung des Fachlehrers).
    Ein Fehler bei *patribus* heißt meist nicht „ich kenne *pater* nicht", sondern „ich
    wusste nicht, dass Dativ und Ablativ Plural der konsonantischen Deklination gleich
    aussehen". Deshalb gibt es hier **kein `recordVocabAttempt`**: Der Leitner-Kasten in
    `progress.js` ist lemma-basiert und könnte nur das Wort häufiger ziehen.
    Der Schlüssel ist stattdessen **Deklination | Kasusmenge | Numerus** – gemessen ergibt
    das 14 Phänomene bis L5, 32 bis L20, 57 über den ganzen Wortschatz, jedes mit dutzenden
    Formen. Wer *patribus* verfehlt, bekommt *mātribus* und *servīs*. Die Gewichtung gilt
    für die laufende Runde; ein dauerhafter zweiter Kasten neben dem von `progress.js`
    gehört besprochen, nicht nebenbei gebaut.
  - **Der Takt klammert die menschliche Spanne ein** (7000 → 2000 ms, Faktor 0,96, sechs
    Plätze). Durchgerechnet in `latein-tests/probe-takt.js` gegen vier Tempi (2,2 / 3,2 /
    4,5 / 6,5 Sekunden je Rolle):
    - Der **Starttakt muss über der langsamsten Sortierzeit liegen**. Mit 4500 ms lag, wer
      6,5 s braucht, ab der ersten Rolle hinten: **6 Rollen in 46 Sekunden**. Und die Spanne
      war flach – 46 bis 67 Sekunden für alle. Nicht das Können entschied, sondern die Uhr.
    - Der **Anschlag muss unter der schnellsten liegen**, sonst endet das Spiel nie: Mit
      2200 ms kam das Modell auf **2066 Rollen in 77 Minuten**.
    Gemessen mit den heutigen Zahlen: **80 / 35 / 27 / 18 Rollen**.
    Dazu eine **Bremse**: Solange das Pult mehr als halb voll ist, zieht der Takt nicht
    weiter an – sonst wird es genau dann schneller, wenn man ohnehin nicht nachkommt.
  - **Keine Herzen.** Falsch einsortiert kostet Zeit, nicht Leben: Die Rolle kehrt aufs Pult
    zurück. Verloren wird nicht an einem Fehler, sondern daran, dass man nicht nachkommt –
    das verzeiht einzelne Patzer und bestraft Raten zuverlässig, weil es Plätze blockiert.
  - **Ziehen UND Tippen.** HTML5-Drag-and-Drop fällt aus: `dragstart` feuert auf iOS-Safari
    nie. Gebaut mit Pointer Events, dazu `touch-action: none` an der Rolle (sonst deutet der
    Browser das Ziehen als Scrollen) und `setPointerCapture` in `try/catch` (wirft es, bliebe
    der halbe Handler liegen und die Rolle unbeweglich).
  - **Die Beschriftung der Fächer liegt auf einem Pergamentband, nicht auf dem Holz.**
    Gemessen: `--ink` auf der Holzleiste nur **3,91**, auf Pergament 11,3. Dieselbe Lehre wie
    beim Bingo. Die Kopfleiste ist **deckend** (#241a10) statt durchscheinend – über einem
    Bild lässt sich kein Kontrast nachrechnen, weder von Hand noch von `pruefe-theme.js`.
  - Bild-Assets in `assets/scrinium/`. Das Pult wird per `border-image` gedehnt, Schnitt
    `0 164 0 165 fill` – **an pult.png gemessen** (linkes Bein bis x=164, rechtes ab x=736).
    Das Fach ist EIN Fach und wird zwei- bis fünfmal nebeneinandergesetzt; ein fertiges
    Fünferregal wäre ab Lektion 1 falsch.
  - **Modus 2: zehn Fächer – Kasus MAL Numerus** (Oktober 2026, gleich nachgereicht).
    Gefragt ist dann nicht mehr „welcher Fall", sondern „welche Form genau".
    - **Das Regal IST die Paradigmentabelle**: Spalten sind die Kasus, Zeilen Singular und
      Plural. Beschriftet wird **einmal am Rand**, nicht zehnmal im Fach – so bleibt Platz,
      und das Ablesen der Tabelle ist gerade die Übung. Die Fächer wachsen wieder mit dem
      Lehrgang: **2 bis L1, 4 ab L2** (Plural), 6 ab L6, 8 ab L7, **10 ab L9**.
    - **Zehn Fächer waren nicht selbstverständlich spielbar** – deshalb vorher gemessen
      (`latein-tests/probe-kasusnumerus.js`): Eine Form passt in **63 % der Fälle in genau
      ein Fach, in 32 % in zwei, nie in mehr als drei**. Das ist fast dieselbe Verteilung
      wie bei fünf Fächern – **schwerer wird der Modus durch die Auswahl, nicht durch die
      Zweideutigkeit**. Wäre eine Form in vier Fächern richtig, wäre es keine Aufgabe mehr;
      `test-scrinium.js` prüft genau das.
    - Die häufigsten Doppelbelegungen liegen **in derselben Zeile** (Dat.+Abl. Pl. 116-mal
      bis L12, Nom.+Akk. Pl. 57-mal, Dat.+Abl. Sg. 39-mal). Die eine, die die Zeilen kreuzt,
      ist **das *-ae* der a-Deklination**: *fīliae* ist Gen. Sg., Dat. Sg. UND Nom. Pl.,
      35-mal bis L12. Genau dort zahlt sich die Rückmeldung aus: Wer *fīliae* in den Genitiv
      Singular legt, liest „Richtig – und auch Dativ Singular und Nominativ Plural."
    - **Getrennte Bestleistung je Modus** (`rollen` und `rollen-numerus`). Zehn Fächer sind
      eine andere Aufgabe; eine gemeinsame Zahl wäre im leichteren Modus nie zu schlagen.
    - **Ein Fach ist seitdem `{ key, kasus, numerus, label }`**, nicht mehr ein Kasus-Kürzel.
      Im ersten Modus ist `numerus` null – dann zählt jede Form des Kasus, gleich welcher
      Zahl. Das Gegenstück im Gitter: `max-height: 100%` am Fach musste weg, sonst rechnet es
      gegen eine gedehnte Gitterzeile und schrumpft die Fächer auf 79 px (gemessen).
  - **Drei Trophäen, alle aus derselben Simulation abgeleitet** (`probe-takt.js`):
    *Archivmeister* (📜, 15/30/45/60 Rollen), *Tabellenfest* (🗂️, 10/20/32/45 – zehn Fächer
    brauchen länger je Rolle, also rückt dieselbe Leiter eine Stufe herunter) und
    ***Doppelblick*** (👀, 4/10/16/24 mehrdeutige Formen in einer Runde).
    Die dritte ist die eigentliche Lernmarke: 32 % aller Nomenformen sind mehrdeutig, in
    einer Runde von 40 Rollen also rund 13. Wer die sicher wegräumt, hat begriffen, dass eine
    Endung mehr als einen Fall tragen kann – und genau deshalb sortiert das Spiel
    mehrdeutige Formen nicht aus.
    Alle drei tragen `bereich: 'bestleistung'` **und** einen Eintrag in `BEST_ACHIEVEMENTS`;
    ohne den zweiten findet `recordBest` sie nie. `test-scrinium.js` prüft beides.
    Gezeigt werden sie **am Rundenende**, nicht während des Laufs – wie bei IssaJump, und
    deshalb bindet auch dieses Spiel `achievementToast.js` nicht ein.
  - **Der Anschlag musste von 2000 auf 1100 ms** (beim Setzen der Schwellen aufgefallen).
    Mit 2000 ms **verlor niemand mehr, der 2,0 Sekunden je Rolle schafft** – das Modell kam
    auf 2097 Rollen in 71 Minuten, bei 1,5 s auf 10 000. Der Anschlag lag also ÜBER der
    menschlichen Grenze, und in kleinen Lektionen mit nur zwei Fächern ist 2 s leicht zu
    unterbieten. Gemessen ändert sich **unterhalb von 1100 ms nichts mehr**: Die Leiter
    lautet 56 / 47 / 40 / 27 / 18 Rollen, und die drei langsameren Tempi sind von der
    Änderung gar nicht betroffen – der Takt zieht je EINGEORDNETER Rolle an, sie kommen nie
    in die Nähe des Anschlags.
    **Die Lehre ist dieselbe wie oben, nur andersherum:** Ein Anschlag, den ein Mensch
    unterbieten kann, macht aus dem Spiel eine Endlosschleife – und aus jeder Bestleistung
    eine Zufallszahl. Wer am Takt dreht, prüft beide Enden.
  - `test-scrinium.js` prüft Fächerzahl und -reihenfolge (mit Gegenprobe gegen die
    Engine-Reihenfolge), dass eine mehrdeutige Form in BEIDEN Fächern zählt, dass der
    Vokabelkasten schweigt (am Verhalten, nicht am Quelltext – im Quelltext steht das Wort
    in einem Kommentar), dass das Phänomen gewichtet wird und genug andere Wörter es teilen,
    und dass die Wiederholungsrunde sich nicht selbst füttert.
  - **Modus 3: das ganze Paradigma** (November 2026, Idee des Fachlehrers: „Jetzt, wo die
    7er alle Kasus haben, müssen wir die Endungen nachhaltig einbauen."). Alle zehn Formen
    EINES Wortes liegen durcheinander auf dem Pult; sie werden ins Regal sortiert, bis die
    vollständige Deklination dasteht. **Keine Uhr, kein Pult-voll-Ende, keine
    Bestleistung** – und damit keine der beiden Dramaturgien, die die ersten beiden Modi
    tragen. Das ist der Punkt: Hier soll nichts ziehen.
    - **GEPRÜFT WIRD ERST, WENN ALLE ZEHN LIEGEN** (Entscheidung des Fachlehrers). Beim
      Legen gibt es kein Urteil – sonst wäre es wieder Modus 2, nur mit zehn Fächern. Beim
      Prüfen bleiben die richtigen **fest** liegen (sie sind Teil der Tabelle, die entstehen
      soll), die falschen kehren auf den Haufen zurück und werden neu einsortiert. Die
      Korrekturschleife IST die Wiederholungsrunde; eine zweite daneben gibt es nicht.
    - **ZEHN PERGAMENTE, DUBLETTEN MEHRFACH** (Entscheidung des Fachlehrers). Gemessen hat
      ein Paradigma nur **6 bis 8 verschiedene** Formen – *fīliae* steht dreimal da. Wer die
      Dubletten einspart, hätte sieben Pergamente für zehn Fächer und nähme dem Modus genau
      seinen Lerngegenstand: dass eine Endung mehr als einen Fall trägt. Jedes Pergament
      trägt alle Fächer, in die es passt; welches der gleichen wohin geht, ist egal.
    - **NUR VOLLSTÄNDIGE PARADIGMEN.** Gemessen haben **317 von 342** Nomen alle zehn
      Formen; die übrigen sind fast alle Pluralia tantum (*arma*, *castra*, *thermae*) und
      haben GAR KEINEN Singular. Eine halbe Tabelle wäre keine Aufgabe, sondern ein Fehler.
      Bis L12 bleiben 108 Wörter.
    - **Die Sperre ab L9** – alle fünf Kasus UND der Plural. Die Zahl kommt aus
      `NounEngine.getKnownCases` / `isPluralKnown`, nicht aus der Datei: Zwei Stellen mit
      derselben Zahl driften auseinander. Abgelehnt wird VOR dem Start, wie
      `startDefense()` im Kastell.
    - **Die Rotation läuft über die Klassen, die DIE AUSWAHL hergibt**, nicht über eine
      feste Liste. Bis L12 sind das drei (konsonantisch, o-, a-); die u-Deklination kommt
      erst in L26, die e- in L21, die i- gar erst bei Caesar. Eine feste Sechserliste stünde
      die halbe Schulzeit lang zur Hälfte leer. Innerhalb der Klasse zieht
      **`zieheOhneKasten`** – die Sperre gegen Wiederholung, ohne den Vokabelkasten zu
      lesen, den Scrīnium ja bewusst nicht bedient.
    - **Verbucht wird wie in den anderen Modi:** Kategorie-Zähler ja, Vokabelkasten nein –
      einmal je Pergament und Prüfung, nicht je Hinlegen, sonst zählte Herumschieben als
      Leistung.
    - **DREI FEHLER, DIE NUR DER BROWSER GEZEIGT HAT**, und alle drei sind lehrreich, weil
      jsdom sie strukturell nicht finden kann – es hat kein Layout:
      1. **Zehn Pergamente in EINER Reihe sind nicht lesbar.** Der Pult hat sechs Plätze;
         zehn davon sind auf einem 768 px breiten iPad je 60 px breit, davon frisst der
         Rahmen 28. Auf dem Schirm stand ***earus*** statt *deārum*, an beiden Enden
         abgeschnitten. `passeSchriftAn` schrumpft zwar, aber nur bis 7 px, und darunter
         liegt die Grenze schon lange. Jetzt **zwei Reihen zu fünf** mit leicht
         überlappenden Zeilen – das ist zugleich der Haufen, um den es ging. Zum Vergleich
         gemessen: Modus 2 ist auf 375 px mit 43 px je Pergament **enger** als der neue
         Modus mit 53–57; die schmale Stelle ist also nicht neu und betrifft eine Breite,
         die im Unterricht nicht vorkommt.
      2. **Die Drehung war wirkungslos.** Sie stand als eigene Regel
         (`.rolle.gestreut { transform: rotate(…) }`), und `setze()` setzt `transform`
         inline – also bei jedem Setzen, also immer. Zehn kerzengerade Pergamente in Reih
         und Glied, und zwar völlig fehlerfrei. Die Drehung wird jetzt in **dasselbe**
         `transform` gerechnet, und sie muss **vor** `legeAufPlatz` gesetzt sein.
      3. **Das fehlende Lemma warf beim Start.** Im Paradigma-Modus steht das Wort über dem
         Regal statt auf jedem Pergament – `passeSchriftAn` lief trotzdem über `.lemma` und
         griff auf `null` zu. In jsdom ist `clientWidth` 0, die Funktion steigt vorher aus,
         der Fehler blieb unsichtbar.
      **Die Lehre:** Ein neuer Modus, der dieselben Bausteine anders zusammensetzt, bringt
      genau die Fehler mit, die am Zusammensetzen hängen – und die sieht man nur im Browser.
      `test-paradigma.js` prüft die beiden letzten seitdem trotzdem, indem es die Maße
      vorgibt, die jsdom fehlen.
    - **Die Aufgabenzeile liegt auf einem Pergamentband, nicht auf der Wand.** Als blosser
      Text über dem Regal war sie praktisch unlesbar: Der Hintergrund ist eine Fotografie
      der Regalwand, auf der `--ink` je nach Buchstabe mal auf Holz und mal in eine dunkle
      Fuge fällt. **Wort für Wort derselbe Fall wie beim Bingo** (dort gemessen 7,53 bis
      2,54 auf derselben Fläche); auf dem Pergamentfeld sind es gleichmässige 11,3.
    - `test-paradigma.js` prüft zwölf Dinge am Verhalten, `gegenprobe-paradigma.js` baut
      **neun** Schäden ein und findet alle. Sie unterscheidet dabei „grün geblieben",
      „durch den Schaden abgestürzt" und „der Test ist gar nicht gelaufen" – die dritte
      Lage hat im Projekt schon einmal ein VERPASST vorgetäuscht.
    - **DABEI AUFGEFALLEN: `test-start.js` hat Scrīniums Modi NIE angefasst.** Das Spiel
      stand dort ohne Modusliste, der Test startete also 50-mal denselben ersten Modus –
      auch Modus 2 war über alle Lektionen nie geprüft. Und der naheliegende Nachtrag
      (`modi: [...]`) half **nicht**: `modi` setzt eine globale Variable, Scrīnium nimmt
      den Modus aber als **Argument** und dreht `modus` beim Aufruf ohne Argument wieder
      auf `kasus`. Dreimal derselbe Modus, 150 Starts, grün. Jetzt über `argumente` –
      141 Starts, **15 saubere Ablehnungen statt 6**. Dieselbe Lehre wie bei
      `test-issa-lauf.js`: Ein Test, der viel läuft, prüft deshalb noch nichts.
