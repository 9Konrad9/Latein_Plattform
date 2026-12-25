# Die Nacharbeit (nacharbeit.js)

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- `nacharbeit.js` – **der Riegel: erst die Fehler, dann das nächste Spiel** (Dezember 2026,
  Entscheidung des Fachlehrers: „Bevor die falschen Antworten nicht wiederholt sind – und zwar
  in Form eines Multiplechoice-Quiz, kann keine neue Runde oder ein anderes Spiel gestartet
  werden. Die Kinder sollen spielen dürfen, aber das Lernen darf nicht in den Hintergrund
  treten.").
  Die API: `merken(frage)` während der Runde, `starten(spielId, titel)` am Rundenende,
  dazu `zuruecksetzen()`, `anzahl()`, `offen()`, `loeschen()`, `zeigen(fertig)`.
  Eine Frage ist `{ aufgabe, wort, antworten[], richtig, kategorie?, hinweis? }`.
  - **SIE IST DIE EINZIGE WIEDERHOLUNGSRUNDE** (Dezember 2026, zweite Entscheidung des
    Fachlehrers, gleich nach der ersten): „Es soll keine zweite Wiederholungsrunde
    werden, sondern die erste ersetzen bzw. überhaupt eine hinzufügen. Also jedes Spiel
    sollte – wenn möglich – eine Wiederholungsrunde haben."
    Gebaut war zuerst das Gegenteil: Die Runde im Spiel blieb der angenehme Weg und
    löschte die Schuld, das Quiz war der Riegel für den, der sie wegklickt. Das waren
    **zwei Wiederholungen hintereinander** – genau das, was nicht sein sollte.
    Jetzt ruft jedes Spiel am Rundenende `LudiNacharbeit.starten(id, titel)`; ohne Fehler
    läuft es durch und niemand merkt davon etwas. **Zwölf Spiele haben sie**, die Runde
    im Spiel ist überall ausgebaut.
  - **GEMERKT WIRD DIE FRAGE, WIE SIE AUF DEM SCHIRM STAND**, nicht das Wort, aus dem sie
    gebaut war. Elf Spiele merkten sich ihre Quelldaten (eine Vokabel, eine ganze Runde,
    einen Satz), und die vier Antworten entstanden erst beim Anzeigen neu – in der
    Wiederholung stünden dann ANDERE Antwortmöglichkeiten da, womöglich ohne die eine,
    auf die jemand hereingefallen ist. `test-wiederholung.js` vergleicht die Knöpfe
    Zeichen für Zeichen mit der gemerkten Frage.
  - **DREI SPIELE BRAUCHTEN EINE ENTSCHEIDUNG, nicht nur eine Umstellung:**
    - **Pendel, Arcus und ViaRomana** fragen „Welches Wort ist das Subjekt / das Partizip
      / das markierte Satzglied?" mit dem Satz als Gegenstand. Gemerkt wird dort **am
      Fehler**, nicht am Rundenende: WELCHER Schritt danebenging, weiß man dort nicht
      mehr – und genau das ist die Frage. Nur der erste Fehler je Schritt, sonst merkt
      wildes Klicken denselben Schritt mehrfach.
    - **Die falschen Antworten kommen aus Wörtern mit ANDERER Rolle.** Bei einem
      mehrteiligen Satzglied wären sonst zwei Knöpfe richtig und einer davon falsch
      gewertet.
    - **Scrīnium** zieht seine Distraktoren nur aus Fächern, die NICHT passen. Eine Form
      gehört oft in zwei (Dativ UND Ablativ); stünde die zweite Lesart als falsche
      Antwort daneben, wäre sie falsch gewertet – **genau der Fehler, den `bedeutung.js`
      behoben hat.** Im Browser nachgesehen: Bei *silentiīs* steht der Ablativ gar nicht
      zur Wahl.
    - **Das Duell trägt bewusst KEINE `kategorie`** an seinen Fragen. Es verbucht seit
      November 2026 nichts, weil je Frage nur die schnellere der beiden Personen
      antwortet – die Wiederholungsrunde darf das nicht durch die Hintertür aufheben.
  - **DIE BEIDEN ALTEN ENTSCHEIDUNGEN GELTEN UNVERÄNDERT, nur an neuer Stelle:** Der
    **Vokabelkasten** bleibt draußen (wer ein Wort erst im zweiten Anlauf und mit der
    Antwort noch im Kopf trifft, hat es nicht gekonnt), die **Kategorie-Zähler** laufen
    weiter (Trophäen zählen Fleiß). Dafür trägt die Frage ihre `kategorie` mit; ohne sie
    wäre die Entscheidung beim Umbau still verlorengegangen. Die Trophäe *Hartnäckig* ist
    aus `review.js` mitgezogen.
  - **`hinweis` ist das dritte Feld, und es ist im BROWSER entstanden.** Pronomina reichte
    seinen ganzen Übersetzungssatz als `aufgabe` hinein – und die Aufgabenzeile steht in
    Versalien und gesperrt, weil dort sonst „Ablativ Plural" steht. Auf dem Schirm waren
    das **sechs Zeilen GROSSBUCHSTABEN**, unlesbar. jsdom konnte das nicht zeigen, es hat
    kein Layout. `hinweis` steht klein und in normaler Schreibung unter dem Wort.
  - **WARUM NICHT IN `review.js`:** Dort liegt die Buchführung EINER Runde, im Speicher, und
    der gemerkte Gegenstand ist für das Modul undurchsichtig – genau deshalb trägt es zehn
    verschiedene Spiele. Hier geht es um eine Schuld, die das Spiel ÜBERLEBT und im
    `localStorage` liegt. **Zwei Lebensdauern gehören nicht in eine Datei.**
  - **EINE ZEILE JE SPIEL**, weil der Riegel an zwei Stellen hängt, die es ohnehin gibt: dem
    **Laden der Seite** und **`LessonFilter.show`**, durch das jedes Spiel seine Runde startet.
    Kein Spiel muss von der Nacharbeit wissen. Dieselbe Überlegung wie bei der Vokabelzeit –
    **was sich mit einer Zeile je Spiel wieder ausbauen lässt, darf man ausprobieren.**
  - **Nicht auf Silentium und Achievements** (begründete Ausnahmen, im Test festgehalten):
    Das eine ist das Werkzeug der Lehrkraft, das andere das Ansehen eigener Trophäen. Beides
    ist kein Spielen, und es zu sperren wäre Schikane.
  - **MULTIPLE CHOICE, WEIL MAN DAMIT IMMER FERTIG WERDEN KANN.** Ein Nachholfenster, aus dem
    jemand nicht herauskommt, weil er eine Form nicht weiß, wäre eine Falle – und die Kinder
    hätten recht, sich darüber zu ärgern. Eine falsche Antwort zeigt die richtige und kommt
    **zurück in die Schlange**: Eine Sperre, die man durch Raten auflöst, ist keine.
  - **Die Fragen liegen in der Form, die `fragen.js` ohnehin baut**: `{ aufgabe, wort,
    antworten[], richtig }`. Unbrauchbares wird verworfen, nicht aufgefüllt – lieber keine
    Nacharbeit als eine, die niemand lösen kann. Zweites Hinterlegen **addiert**, sonst
    sammelte sich still ein Stapel an, den niemand mehr abträgt.
  - **Der Stilblock steht im Modul, nicht in `theme.css`** – die Schicht liegt über JEDER
    Seite, auch über den fünf, die `theme.css` gar nicht einbinden, und muss deshalb ohne die
    Theme-Variablen auskommen. `.nacharbeit-btn` steht als begründete Ausnahme in
    `KNOEPFE_MIT_GRUND`. Kontraste gemessen: Text auf dem Blatt **11,22**, Titel 5,86,
    Hinweis 6,65, Knopf in Ruhe 13,04, weiß auf „richtig" 5,32, auf „falsch" 7,51.
    **Drei dieser Zahlen hatte ich zuerst hingeschrieben, zwei davon falsch.**
  - **DER FEHLER IM MODUL SELBST, den erst der Test fand:** Hier stand
    `if (!daten || laeuftGerade) { fertig(); }` – und damit war der Riegel offen. Wer auf der
    Seite HINTER dem laufenden Quiz „Runde starten" antippte, bekam die Lektionsauswahl
    darunter aufgeblendet. Der Rückruf wird jetzt aufgehoben und erst nach dem Quiz gerufen.
    Gefunden hat ihn eine Probe, die fragt, ob die Auswahl **wirklich aufgeht** – eine Probe am
    Rückruf wäre auch grün gewesen, wenn gar nichts erschiene.
  - **DIE EINZIGE LÜCKE, DIE ER HÄTTE:** ein Knopf, der mit derselben Lektionsauswahl direkt
    neu startet, ohne `LessonFilter.show`. Heute geht jeder Neustart der Spiele, die eine
    Schuld erzeugen können, über `promptLessonsAndStart` – nachgesehen, nicht angenommen, und
    am Verhalten festgenagelt. **Wer ein weiteres Spiel anhängt, prüft seinen Neustart-Knopf
    mit.**
  - **EIN ECHTER FEHLER BEIM AUSBAU, und er ist die Warnung für den nächsten:** Beim
    Herausschneiden der alten Wiederholungsrunde aus `Duell.html` ist **`translateType`
    mitgegangen** – die Funktion stand zwischen `startReview` und `nextRound`. Gefunden
    hat das `test-wiederholung.js`, und zwar nur MANCHMAL: Das Duell würfelt den
    Fragetyp, und `translateType` kommt nur in der Bedeutungsfrage vor. **Wer einen
    Block zwischen zwei Marken herausschneidet, sieht nach, was noch darin stand.**
    (Dieselbe Sorte Schaden hat im selben Durchgang in `IssaJump.html` das `*/` eines
    Blockkommentars mitgenommen – dort fiel es sofort auf, weil die Datei nicht mehr
    parste.)
  - **Die Testlage nach dem Umbau:** `test-nacharbeit.js` prüft sieben Dinge am
    Verhalten (Riegel, Quiz, Neustart-Knopf, Einbindung), `test-wiederholung.js` fährt
    **alle zwölf Spiele** durch – falsch antworten, Runde beenden, nachsehen, was auf dem
    Schirm steht – und `gegenprobe-nacharbeit.js` baut **elf** Schäden ein und findet
    alle. Sie fährt dafür BEIDE Tests: Ein Schaden in einem einzelnen Spiel fällt dem
    ersten gar nicht auf.
  - **SIEBEN TESTS HINGEN AM ALTEN MECHANISMUS** und sind mitgezogen worden, nicht
    weggeworfen: `test-antworten`, `test-achievements`, `test-arcus`, `test-issa`,
    `test-issa-lauf`, `test-issacurrit`, `test-principia`, `test-scrinium`. Wo eine Probe
    gegenstandslos wurde (Issas „die Wiederholung muss ENDEN", die Höhensperre, Scrīniums
    „sie füttert sich nicht selbst"), steht an ihrer Stelle ein Absatz, der sagt WARUM sie
    weg ist und WO die Frage jetzt gestellt wird. **Ein Test, der eine abgeschaffte Regel
    festhält, ist schlimmer als keiner** – aber ein stillschweigend gelöschter Test ist
    genauso schlimm.

- **Falsch beantwortetes am Rundenende wiederholen** – GEBAUT (September 2026). Von den
  Schüler:innen gewünscht: Nach der letzten Frage nicht einfach zur Auswertung, sondern die
  danebengegangenen Vokabeln noch einmal durchgehen.

  Die Buchführung liegt an EINER Stelle, nicht zehnmal in den Spielen – bis Dezember
  2026 in `review.js`, seitdem in `nacharbeit.js`. `progress.js` hält
  nur den dauerhaften Leitner-Kasten; `getWeakVocab()` ist etwas anderes, nämlich die
  dauerhaft schwachen Wörter über alle Sitzungen.

  **Mein Einwand gegen das Zusammenlegen war falsch.** Ich hatte argumentiert, die Spiele
  merkten sich Verschiedenes – eine Vokabel, eine ganze Runde, eine Frage samt Fragetyp –
  und daran müsse eine gemeinsame Fassung scheitern. Das stimmt nicht: Verschieden ist,
  wie eine Frage AUSSIEHT und wie sie wieder gestellt wird. Die Buchführung ist überall
  dieselbe, und für sie ist der gemerkte Gegenstand undurchsichtig.

  **Was das damals strukturell brachte** (die Runde im Spiel gibt es seit Dezember 2026
  nicht mehr – siehe `nacharbeit.js`): `LudiReview.merken()` tat nichts, solange die
  Wiederholung lief. Damit konnte die zweite Runde sich nicht selbst füttern – vorher
  war das eine Regel, die zehn Dateien einhalten mussten, indem jede ihr
  `missedItems.push` an `!isReviewMode` hängte. Eine davon zu vergessen hieße: eine
  Runde, die nie endet. **Heute kann das gar nicht mehr passieren**, weil die
  Wiederholungsrunde kein Spielzustand mehr ist, sondern eine eigene Schicht.

  Eine Ausnahme gibt es: Issa hat ZWEI Zeiger, weil die Plattformen für die nächsten
  Wörter schon nachwachsen, während noch bei den unteren geantwortet wird. Der zweite
  Zeiger gehörte dem Spiel; `LudiReview.liste()` gab ihm die Warteschlange lesend heraus.
  (Auch das ist mit dem Umbau weggefallen.)
  - **Entschieden (Fachlehrer):** Die Wiederholungsrunde zählt **nicht** in den Leitner-Kasten
    ein. Begründung: Sonst ginge der Fortschritt zu schnell – wer ein Wort erst im zweiten
    Anlauf und mit der Antwort noch im Kopf trifft, hat es nicht gekonnt.
    Technisch heißt das: in der zweiten Runde **kein** `recordVocabAttempt`.
  - **Gebaut in zehn Spielen.** Neun davon haben einen Vokabelkasten; das **Duell** hat die
    Wiederholungsrunde, verbucht aber seit November 2026 **nichts** (siehe `duell.md`) – seine Runde steht trotzdem in `test-wiederholung.js`, nur mit umgedrehter
    Erwartung. Draußen bleiben Bomba (das Gerät
    wandert im Kreis, die Runde endet mit dem Knall), die Fliegenklatsche (kein
    Richtig/Falsch) und Circus' Kartenmodus (der hat kein Ende, sondern läuft, bis jemand
    zurück ins Menü geht – es gäbe keinen Moment, an dem sich die Fehler anbieten ließen).
  - **Entschieden (Fachlehrer): feste zweite Runde.** EIN Durchgang durch die Fehler, dann
    Schluss – nicht so lange, bis alles sitzt. Daraus folgt, dass die Wiederholung sich
    nicht selbst füttern darf: Jedes `missedItems.push` hängt an `!isReviewMode`, sonst
    liefe sie im schlimmsten Fall endlos. `test-wiederholung.js` prüft beides.
  - **Was in der Wiederholung sonst noch ruht**, je Spiel verschieden und jeweils aus
    demselben Grund – das Spiel ist entschieden, wiederholt wird nur noch:
    Kastells Mauerstärke, Villas Baufortschritt (sonst wäre sie zweimal fertig), Circus'
    Wagen und Gegner samt Kartenuhr, Duells Herzen und Countdown, Issas Herzen
    (mit drei Herzen wäre bei drei Fehlern Schluss, statt die Liste durchzuspielen).
  - **Die Entscheidung stand da, umgesetzt war sie nicht.** Alle fünf riefen
    `recordVocabAttempt` ungeschützt auf – der Rest der Runde war sauber getrennt
    (Mauerstärke, Punkte, `missedItems` hingen überall an `!isReviewMode`), nur der
    Kasten nicht. Kastells Endtext behauptete sogar „Was diesmal wieder falsch war,
    bleibt auf Rot", was damit nur zufällig stimmte. `test-wiederholung.js` nagelt es
    jetzt fest, und zwar am Verhalten: Spiel starten, antworten (der Kasten MUSS sich
    melden), `startReview()` über den echten Weg, wieder antworten (er darf NICHT).
    Die Gegenprobe gehört dazu – ohne sie wäre der Test auch grün, wenn ein Spiel den
    Kasten nie bedient.
  - **Entschieden (Fachlehrer): Die Achievement-Zähler laufen in der Wiederholung
    WEITER**, anders als der Vokabelkasten. Der Unterschied ist der Zweck: Der Kasten
    steuert, welches Wort wie oft drankommt – da wäre ein Treffer mit der Antwort noch
    im Kopf irreführend. Die Trophäen zählen Fleiß, und wer seine Fehler nochmal
    durchgeht, hat den Fleiß aufgebracht.
    Das steht als Kommentar an allen fünf `recordCategoryAttempt`-Stellen, direkt unter
    dem abgeschalteten `recordVocabAttempt` – sonst liest es sich wie ein Vergessen und
    wird beim nächsten Mal „mitrepariert".
