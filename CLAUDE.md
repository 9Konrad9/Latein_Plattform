# Lūdī Rōmānī / Latein-Arena – Projektkontext für Claude Code

Latein-Lernplattform zum Lehrbuch *Pontes* (Lektion 0–35 + T1–T4), Gymnasium Baden-Württemberg.
Browserbasiert, kein Server/Backend, kein Login – reines HTML/CSS/JS, Fortschritt liegt lokal im
`localStorage` des jeweiligen Browsers.

## Grundprinzip

Alle Spiele arbeiten mit echtem, lektionsgefiltertem Wortschatz aus `vocabulary.js` (900+ Einträge).
Schüler:innen wählen vor jeder Runde, bis zu welcher Lektion geübt werden soll (`lessonFilter.js`).
Formen werden **live generiert**, nicht aus festen Beispielsätzen – deshalb wiederholen sich Sätze
praktisch nie, und der Schwierigkeitsgrad wächst automatisch mit der Lektionsauswahl mit.

## Zentrale Dateien (von (fast) jedem Spiel eingebunden)

- `vocabulary.js` – die Wortschatz-Datenbank. Jeder Eintrag: `{ latin, lesson, type, middle,
  gram_clue, gram_class, meaning, ... }`. Bei Verben zusätzlich `perfect`, `perfectLesson`, `ppp`,
  `pppLesson` (nur gesetzt, wenn die Form SPÄTER gelehrt wird als das Wort selbst).
  Für den Satzbau tragen Verben außerdem `valenz` (`"akk" | "dat" | "dat+akk" | "intrans" |
  `"abl"` | `"gen"`, oder ein Array, wenn beide Verwendungen gelten) und `subjBelebt`
  (verlangt das Verb ein Lebewesen als Subjekt?); Nomen tragen `belebt`
  (`"person" | "tier" | "sache"`). Mehrteilige Lemmata haben `satzbau: false`.
  Dazu seit Oktober 2026 das **thematische Feld** `thema` an allen 342 Nomen – zwölf
  Themen, **genau eines je Wort**. Es ist für das **Quartett** da und hat mit `feld`
  NICHTS zu tun: `feld` ist danach geschnitten, was ein VERB mit einer Sache anfangen
  kann, `thema` danach, worüber ein Wort handelt. *gladius* ist `thema: krieg` /
  `feld: ding`, *silva* ist `natur` / `ort`, *oculus* ist `koerper` / `ding` – zwei
  Achsen, zwei Felder. Gepflegt wird es in `latein-tests/thema.json`,
  `einbau-thema.js` schreibt es nach `vocabulary.js`.
  Dazu seit Oktober 2026 die **Objektseite**, in zwei Stufen: `objArt` (`"belebt" | "sache"`)
  sagt, was ein Verb als Akkusativobjekt verträgt, `datArt` dasselbe für die drei Dativverben,
  deren Dativ keine Person ist; darunter trägt jede Sache ein `feld` (`"ding" | "ort" |
  `"text" | "zeit" | "stoff" | "abstrakt"`) und jedes wählerische Verb ein `objFeld` mit dem,
  was es verträgt. **Fehlt eines dieser Felder, ist alles recht** – siehe „Semantik Stufe 2a“
  und „2b“. Diese acht Felder sind fachlich gegengelesen – NICHT im Vorbeigehen ändern.
- `nounEngine.js` – zentrale Deklinations-Engine für Substantive. API: `NounEngine.decline(nounObj)`
  gibt `{ sg: {nom,gen,dat,akk,abl}, pl: {...}, gender }` zurück (Werte können `null` sein bei
  defektiven Nomen wie *vīs*!). `NounEngine.getForm(nounObj, caseKey, numerus)` für Einzelformen.
- `verbEngine.js` – zentrale Konjugations-Engine. Deckt ab: Aktiv/Passiv (5 Tempora), Imperativ,
  Infinitive (4 Kombinationen), PPA, Konjunktiv (4 Tempora × 2 Genera), Gerundium/Gerundivum.
  Kernfunktion: `VerbEngine.getFormsForTempus(verbObj, tempus, genus)` → Array mit 6 Personalformen.
  Kennt alle unregelmäßigen Verbfamilien, Deponentien, *fierī*, sowie die Sonderfälle *dare*
  (kurze Vokale) und die 3 lexikalisierten Imperativ-Kurzformen (*dūc, dīc, fac*).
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
  braucht, steht beim Duell weiter unten.
  (`LudiProgress.recordCategoryAttempt`, `getAchievementOverview`). Speichert in `localStorage`.
- `formen.js` – **der Formenkatalog** (Oktober 2026). Die Engines rechnen, aber sie sagen
  nicht, WELCHE Formen eine Lektionsauswahl hergibt, wie häufig eine Form ist und wie sie
  heißt. `LudiFormen.nomenSlots(nounObj, maxLesson)` und `verbSlots(verbObj, maxLesson)`
  geben Listen von `{ form, label, weight, merkmale }` zurück; dazu `istPassivform(slot)`
  und `kannPersoenlichesPassiv(verbObj)`.
  **Die `merkmale` sind der Grund für das Modul**: An ihnen (art, modus, tempus, genus,
  person, numerus, kasus) hängt, welche Formen einander ähnlich sehen – im Kastell für die
  Distraktoren, und in jedem weiteren Spiel, das Formen vergleicht.
  **Die Lektionsgrenzen stehen hier NICHT noch einmal**, sondern kommen durchweg aus den
  Engines (`getKnownCases`, `getKnownCombinations`, `isImperativeKnown` …). Zwei Stellen mit
  denselben Zahlen driften auseinander.
  **Der Katalog enthält KEINE Formen, die es nicht gibt** (Oktober 2026). Die Engine
  bildet zu fast jedem Verb Passivformen – sie konjugiert, sie denkt nicht –, und so
  standen *venīmur*, *clāmātur*, *sedēris* im Katalog: gemessen **10 % aller Verbformen**.
  `verbSlots` fragt deshalb `hatPassivFormen(verbObj)`, bevor es eine Passivform ausgibt.
  - **`hatPassivFormen` ist NICHT `kannPersoenlichesPassiv`**, und daran hängt alles:
    **Deponentien und *fierī* sind die Ausnahme.** Ihre Formen sind passiv GEBILDET und
    ihre Bedeutung ist aktiv; andere Formen haben sie nicht. Wer sie mitfiltert, löscht
    sie vollständig – gemessen **12 von 21 Deponentien mit 672 Formen** (*cōnārī, loquī,*
    *morī, proficīscī, ūtī, fierī* …), nämlich genau die, deren `valenz` kein `akk` trägt.
    Die neun transitiven (*hortārī* & Co.) überleben und halten jede Summenprobe oben –
    **die Gegenprobe hat den Schaden deshalb zuerst NICHT gefunden**. `test-formen.js`
    zählt seitdem jedes Deponens einzeln.
  - **Der Infinitiv braucht eine eigene Zeile.** Indikativ und Konjunktiv hängen an
    `passivKnown`, die Infinitive nicht – *venīrī* wäre sonst die eine Passivform, die
    übrig bliebe. Die Gegenprobe baut genau diese Lücke wieder ein.
  - **Warum hier und nicht im Spiel:** Der Passiv-Modus des Kastells hatte die Prüfung
    längst, aber am TOPF (welche Verben kommen dran?) statt am KATALOG (welche Formen gibt
    es?) – und half dem Modus daneben deshalb nicht. Der Katalog sagt, welche Formen eine
    Lektionsauswahl hergibt; eine Form, die es nicht gibt, gehört nicht dazu.
  - Der Passiv-Modus filtert weiterhin selbst: Er will Deponentien **nicht**, obwohl ihre
    Formen existieren. Das ist eine andere Frage und bleibt dort.
  Bis Oktober 2026 stand das alles in `Kastell.html` – 194 Zeilen, die ein zweites
  Formenspiel hätte abschreiben müssen. Was im Kastell BLIEB, ist das Bauen einer Runde:
  welche vier Antworten nebeneinander stehen (`buildRoundFromSlots`, `waehleDistraktoren`,
  die Achsen-Logik). Das ist eine andere Frage als „welche Formen gibt es".

  **DIE QUANTITÄT ENTSCHEIDET NICHT ÜBER DEN KASUS** (November 2026, aus dem Unterricht
  gemeldet). `LudiFormen.ohneLaengen(form)` und `gleicheSchreibung(a, b)` – zwei Formen
  sind für das Auge DIESELBE, wenn sie sich nur in der Länge unterscheiden.
  - **Der Anlass, wörtlich:** „Die Spiele unterscheiden oft durch die Quantität auf der
    Endung, in der Realität treffen wir diese Unterscheidung nicht, da oft die Quantitäten
    nicht eingezeichnet sind. Es ist blöd, weil die Schülis nicht verstehen, warum *statua*
    mit langem a nicht in den Nominativ passt, obwohl die Endung doch technisch gesehen
    stimmt." **Eine Unterscheidung, die am Schriftbild nicht zu treffen ist, darf kein
    Falsch kosten.**
  - **ES SIND ZWEI DEKLINATIONEN, nicht eine** (`latein-tests/probe-quantitaet.js`):

    | Paar | Wörter | Beispiel |
    |---|---|---|
    | Nom Sg = Abl Sg | **70 von 79** a-Deklination | *statua* / *statuā* |
    | Nom Sg = Gen Sg = Nom Pl = Akk Pl | **21 von 21** u-Deklination | *manus* / *manūs* |

    Zusammen **91 von 342 Nomen (27 %)**. Die u-Deklination ist der härtere Fall – bei
    *exercitus* fallen VIER Lesarten auf eine Schreibung. Betroffen sind **6 % der
    Nomenformen** je Lektionsspanne (ab L7, wenn der Ablativ dazukommt).
  - **DIE VERBEN SIND AUCH BETROFFEN, und ich hatte sie beim Fragen übersehen**
    (`probe-quantitaet-verben.js`): nur **0,8 bis 1,6 %** der Verbformen, aber es sind
    genau die klassischen Fälle – *venit/vēnit*, *legit/lēgit*, *fugit/fūgit* (Präsens
    gegen Perfekt, 3. Sg und 1. Pl, 9 Verben) und **80 Verben** mit *vinceris/vincēris*
    (Präsens gegen Futur I Passiv, konsonantische Konjugation). Die Regel gilt deshalb
    für Nomen UND Verben.
  - **`ohneLaengen` nimmt genau sechs Buchstaben weg** – ā ē ī ō ū ȳ. Gemessen sind das
    alle, die in erzeugten Formen überhaupt vorkommen: keine Breven, nichts Kombinierendes,
    alles in NFC. Die deutschen Umlaute in Bedeutungen und Hinweisen bleiben unberührt,
    sie stehen nie in einer lateinischen Form.
  - **Warum hier und nicht dreimal in den Spielen:** Scrīnium verteilt danach seine Fächer,
    das Kastell seine Distraktoren, Pronomina seine Antwortknöpfe. Pronomina bindet
    `formen.js` seitdem ein, nur für diese eine Funktion – eine zweite Makrontabelle wäre
    genau die Stelle, die auseinanderläuft.

  **Was die drei Spiele daraus machen, ist VERSCHIEDEN, und zwar mit Grund:**
  - **Scrīnium zeigt die Form OHNE Längen** (Entscheidung des Fachlehrers) – „statua",
    wie im Text. Das Lemma darunter behält seine Längen, denn es ist der
    Vokabelheft-Eintrag. Dort IST der Strich der verdeckte Hinweis, den es zu entfernen
    gilt.
  - **Pronomina behält die Längen auf dem Knopf.** Dort ist die Form die ANTWORT, nicht
    die Frage – gefragt wird nach KNG-Kongruenz, der Kasus steht in der Aufgabe. Verhindert
    wird nur, dass zwei Knöpfe dasselbe Schriftbild tragen (*illā* neben *illa*): Davon war
    einer falsch gewertet, und zu unterscheiden waren sie nicht. Gemessen 2–5 % der Runden,
    jetzt 0 von 600.
  - **Villa ist gar nicht betroffen** – es fragt nur Nom, Gen und Akk ab (`erlaubteFaelle`),
    der Ablativ kommt dort nicht vor. Gemessen 0 Kollisionen in 600 Runden. **Das steht
    hier, damit niemand es noch einmal nachsieht.**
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

- **Der Caesar-Wortschatz** (Oktober 2026) steht in `vocabulary.js` unter **`lesson: 36` bis
  `43`** – eine Stufe je Kapitel von *Bellum Gallicum* I 1–8, hinter T1–T4. Sie schalten die
  ganze Formenlehre frei, was für die Lektüre richtig ist. **84 Einträge**: 43 Substantive,
  32 Verben, 6 Adjektive, 1 Adverb, 1 Präposition, 1 Pronomen.
  - **Nach Kapiteln unterteilt** (nachträglich gewünscht, nachdem die ersten drei Kapitel
    gelesen waren). Ein Wort steht bei dem Kapitel, in dem es **zuerst** vorkommt – gemessen
    am Text, nicht geschätzt (`latein-tests/caesar-kapitel.js`):

    | Kapitel | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
    |---|---|---|---|---|---|---|---|---|
    | Stufe | 36 | 37 | 38 | 39 | 40 | 41 | 42 | 43 |
    | neue Wörter | 24 | 15 | 20 | 6 | 6 | 2 | 8 | 3 |
    | kumuliert | 24 | 39 | **59** | 65 | 71 | 73 | 81 | 84 |

    **Kapitel 8 ist anders entstanden als 1–7, und das muss man wissen:** Seine Liste kam
    vom Fachlehrer als fertige **Kapitel-Wortliste** – zwanzig Wörter, von denen
    **siebzehn längst im Lehrgang standen** (*lēx* in L15, *ōrātiō* in L19, *imperāre* in
    L23, *lātus* in T1 …). Neu waren nur **drei**: *trāns*, *ūllus*, *repellere*. Die
    Zuordnung ist deshalb **nicht am Text gemessen** wie bei 1–7; wer das nachholen will,
    gibt `test-caesar.js` die Textdatei mit.

    Einzelne späte Kapitel sind zu klein für eine Runde (Kap. 6 hat zwei Wörter) – die Spiele
    lehnen das sauber ab, und im Unterricht wählt man ohnehin mehrere Stufen.
  - **Fallstricke beim Zuordnen am Text**, beide teuer bezahlt und deshalb notiert:
    `middle` ist `"multitūdinis f."` mit dem Geschlecht dahinter – wer die Nichtbuchstaben
    einfach wegwirft, sucht nach `multitudinisf` und findet elf Wörter nicht. Und beim
    Endungsabwerfen muss die **kürzeste** passende Endung weg, nicht die erste in der Liste:
    Von `ignis` blieb über `nis` nur `ig` übrig (zu kurz), und ein blindes Kürzen um zwei
    Zeichen als Ersatz machte aus `efferō` ein `effe`, das `effeminandos` in Kapitel 1 traf –
    wo *efferre* gar nicht steht.
  - **Woher die Auswahl kommt: aus dem Text.** Die 604 Wortformen von BG I 1–7 (gemeinfrei)
    wurden gegen die 917 vorhandenen Einträge gehalten; übrig blieben diese 81. Der Pontes-
    Wortschatz deckt mehr ab, als man denkt – *flūmen, oppidum, exercitus, legiō, proelium,*
    *cōnārī, persuādēre, cōnstituere* standen längst drin.
  - **Warum nichts übernommen wurde:** Es gibt **keine frei lizenzierte deutsche**
    Caesar-Wortliste. Die *Dickinson College Commentaries* stellen ihre Kernwortschätze unter
    CC BY-SA, aber in dreizehn Sprachen **ohne Deutsch**; alles Deutsche (Klett, Buchner,
    Reclam) ist urheberrechtlich geschützt. Die Bedeutungen sind deshalb selbst geschrieben.
    **Wer das erweitert, prüft das erneut – und schreibt die Bedeutungen selbst.**
  - **Keine Eigennamen** (Entscheidung des Fachlehrers): *Helvētiī, Orgetorīx, Garumna* stehen
    nicht drin. „Was bedeutet Orgetorix?" ist keine sinnvolle Frage; die Namen klärt der
    Unterricht.
  - **Nicht aufgenommen, obwohl im Text:** die Komparative *ulterior* und *īnferior*. Sie
    stünden in Villas KNG-Spiel zwischen den o-/a-Adjektiven und würden dort falsch
    dekliniert. Wer sie braucht, behandelt sie eigens.
  - **`perfectLesson`/`pppLesson` bleiben leer.** Die beiden Felder sagen, dass eine Form
    SPÄTER drankommt als das Wort – auf der Lektürestufe ist längst alles eingeführt.
  - `test-caesar.js` prüft die Einträge gegen die Engines (jede Deklination, jede Konjugation),
    gegen Dopplungen mit dem Pontes-Teil und auf die Feldkonventionen. Mit der heruntergeladenen
    Textdatei als Argument prüft er zusätzlich, dass **jedes Wort wirklich im Text steht** –
    dabei ist aufgefallen, dass Caesar *adsciscunt* schreibt, nicht *asciscunt*.
- **Die Lektionsauswahl beschriftet ihre Stufen** (`LESSON_LABELS` in `lessonFilter.js`):
  0 = „Salvē", 32–35 = „T1"–„T4", 36–43 = „Caesar 1"–„Caesar 8", 44 = „Konnektoren".
  Vorher gab es nur den
  Sonderfall 0, und die
  Transitio-Lektionen hießen „Lektion 32" bis „Lektion 35" – im Buch heißen sie T1–T4, und
  niemand sucht sie unter einer Zahl. **Wer eine Stufe ergänzt, ergänzt sie dort.**
- **EIN WORT KANN MEHREREN STUFEN ANGEHÖREN** (`auchLektionen`, November 2026). Anlass war
  Caesar 8: Die Kapitel-Wortlisten des Lehrbuchs sind **kumulativ** – Kapitel 8 nennt zwanzig
  Wörter, von denen siebzehn längst im Lehrgang stehen. **Im Unterricht ist die
  EINZELLEKTION der Normalfall**, und wer „nur Caesar 8" anklickt, bekäme sonst drei Wörter
  statt zwanzig.
  - **DER FALSCHE WEG WÄRE EIN ZWEITER EINTRAG**, und zwar genau der Fehler, den
    `bedeutung.js` behoben hat: Zwei Einträge für *lēx* mit „das Gesetz" und „Gesetz" –
    in einem Topf, der beide enthält, stünde die eine richtige Übersetzung als FALSCHE
    Antwort auf die andere. Aus dem Unterricht gemeldet und der ärgerlichste Fehler, den
    dieses Projekt hatte. Stattdessen trägt der **vorhandene** Eintrag ein
    `auchLektionen: [43]`.
  - **Das Feld ADDIERT nur, es nimmt nie etwas weg.** Ein Wort bleibt immer auch in seiner
    eigenen Lektion. Für die Spanne („bis Lektion X") ändert sich dadurch nichts: Die
    Zusatzstufen sind die höchsten, eine Spanne, die sie einschließt, enthält ohnehin alles
    darunter.
  - **Dass das drei Zeilen kostet, liegt an EINER Stelle:** Der Topf wird in
    `lessonFilter.js` gebaut und nirgends sonst. Die Zuordnung steht dort in `passt()` und
    wird **exportiert**. Gebraucht hat den Export die Vokabelzeit – sie bog
    `LessonFilter.show` um und brauchte dieselbe Regel; ein eigener Vergleich gegen
    `v.lesson` hätte dort die Zusatzstufen still verschluckt, und sie hätte einen anderen
    Topf gehabt als dasselbe Spiel außerhalb. **Die Vokabelzeit ist im November 2026 aus
    dem Projekt** (siehe unten), der Export ist damit vorerst ungenutzt und bleibt trotzdem:
    Die nächste Stelle, die den Topf anders aufbaut, klopft genau hier wieder an. Zwei
    Stellen mit derselben Logik driften auseinander.
  - **Die Kacheln entstehen mit** (`getAvailableLessons` vereinigt beide Felder) – sonst gäbe
    es die Stufe im Wortschatz, aber keinen Knopf dafür.
  - **`test-caesar.js` leitet die Kapitelspanne jetzt aus `LESSON_LABELS` ab.** Dort stand
    die Obergrenze **fest auf 42**, und mit Kapitel 8 meldete der Test dessen Einträge als
    falsch einsortiert. Eine zweite Liste derselben Zahlen driftet ab – „Caesar 9" kostet
    jetzt nur die Label-Zeile.
  - **UND DERSELBE FEHLER STAND IN `test-start.js`, nur still:** Dort lief
    `for (let L = 1; L <= 42; L++)`. Die neuen Stufen 43 und 44 hat der Test also **nie
    angefasst** – er blieb grün und sagte über sie **nichts**. Genau die Sorte Fehler, die
    dieser Test finden soll, nur in ihm selbst; dieselbe Lehre wie bei `test-issa-lauf.js`
    („ein Test, der viel läuft, prüft deshalb noch nichts"). Jetzt kommen die Stufen aus
    `LessonFilter.getAvailableLessons` – **44 Stufen statt 42**.
  - **Und er prüfte den falschen Topf.** Seine Auswahl hieß `v.lesson === L`, also ohne
    `auchLektionen`: Für „nur Konnektoren" wäre der Topf **leer** gewesen statt achtzehn
    Wörter groß. Dazu baute er `lektionen` aus den **Eigenlektionen der Wörter** statt aus
    den gewählten Stufen – bei „nur Konnektoren" hätte er `[0,1,3,4,7,…]` übergeben und
    damit eine ganz andere Lektionsspanne behauptet, an der `maxSelectedLesson` hängt.
    Beides kommt jetzt aus dem echten Filter.
  - **Gegengeprüft, dass die Formenspiele wirklich ablehnen** (`probe-stufe44.js`): Alle
    fünf – Scrīnium, Kastell (alle drei Modi), Villa, Pendel, Principia – lehnen Stufe 44
    mit einer sinnvollen Meldung ab, und auf dem Schirm steht kein `undefined`. „Kein
    Absturz" wäre hier zu wenig gewesen.

- **DIE STUFE 44 „KONNEKTOREN"** (November 2026) ist **kein Kapitel und keine Lektion**,
  sondern eine Übersicht: *et/-que, sed/autem, cum* (Präp. UND `cum (Konj.)`), *ut/nē,*
  *quod, sī/nisi, tamen, nam/enim, ita/sīc, iam/tum*. **Achtzehn Einträge, kein einziger
  neu** – sie kommen alle über `auchLektionen` dorthin. *ut* und *sī* stehen in beiden
  Listen und tragen deshalb `[43, 44]`.
  - **SIE IST EINE REINE BEDEUTUNGSSTUFE, und das ist gemessen** (`probe-caesar8.js`):
    null Nomen, null Verben, null Adjektive. Kastell, Principia, Scrīnium, Villa und die
    Satzbauspiele **lehnen sie also ab** – richtig so, und `test-start.js` prüft, dass sie
    das sauber tun statt zu stürzen. Es gehen: **Circus, Issa springt und Memoria**
    (10 Wörter mit eindeutiger Bedeutung, also reicht es für 8 Paare). **Bingo nicht** –
    es braucht 16 eindeutige.
  - Acht der achtzehn fallen aus `eindeutigerTopf` heraus, weil sie sich eine Bedeutung
    teilen: *et*/*-que* („und"), *sed*/*autem* („aber"), *ita*/*sīc* („so"), *ut*,
    *cum (Konj.)*. Das ist kein Fehler, sondern genau die Siebung, für die es sie gibt.
  - **Caesar 8 ist dagegen für sich allein spielbar** (gemessen): 3 Nomen, 5 Verben,
    4 Adjektive, 4 Adverbien, 2 Konjunktionen, 1 Präposition, 1 Pronomen – jedes Spiel
    nimmt es, 19 der 20 haben eine eindeutige Bedeutung.

- **DREI NEUE EINTRÄGE, und bei jedem steckt eine Entscheidung drin:**
  - ***ūllus, -a, -um* ist `type: "pronoun"`, NICHT `adjective`.** Es ist ein
    Pronominaladjektiv (Gen. Sg. *ūllīus*, Dat. Sg. *ūllī* für alle Geschlechter). Als
    `adjective` stünde es in Villas KNG-Spiel zwischen den o-/a-Adjektiven und würde dort
    falsch dekliniert – **genau der Grund, aus dem *ulterior* und *īnferior* draußen
    geblieben sind**. Gebeugt werden nur `adjective`, `noun` und `verb` (Villa, Kastell,
    Principia, Scrīnium – nachgesehen, nicht angenommen); als Pronomen ist das Wort
    lernbar, ohne irgendwo erfunden gebeugt zu werden.
  - ***trāns*** ist Präposition + Akk. Das Beispiel des Fachlehrers („bspw. Alpes") steht im
    `gram_clue`, nicht in der Bedeutung – sonst stünde es als Antwort auf einer Knopffläche.
  - ***repellere*** trägt **kein `objArt`/`objFeld`**. Der Leitsatz des Projekts lautet „im
    Zweifel egal": Eine zu enge Regel nimmt richtige Sätze weg, eine fehlende lässt nur den
    alten Zustand bestehen. *repellere* geht mit Feinden wie mit einem Angriff. Das Perfekt
    hat **Doppel-p** (*reppulī*) und steht deshalb auch im `gram_clue`.
  - **`perfectLesson`/`pppLesson` bleiben leer**, wie bei allen Lektürestufen.

- **MEIN EIGENER FEHLER BEIM ABGLEICH, und er ist die Spiegelung einer Falle, die hier schon
  steht:** Um die Liste gegen den Bestand zu halten, habe ich die Lemmata makronfrei
  normalisiert – und dabei **alle Nichtbuchstaben weggeworfen**. Ein Adjektiv steht aber als
  `"lātus, -a, -um"` in der Datenbank, also wurde daraus `latusaum`, und das traf nichts.
  **Drei der sechs „neuen" Wörter standen längst drin** (*lātus*, *angustus*, *extrēmus*) –
  ich hätte drei Dubletten angelegt, also genau den Fehler, gegen den der ganze Abschnitt
  oben argumentiert. Aufgefallen ist es erst beim Prüfen der BEDEUTUNGEN auf Kollisionen,
  nicht beim Lemma-Abgleich.
  **Dieselbe Falle steht beim Caesar-Wortschatz schon beschrieben** – dort hieß sie
  `multitudinisf` und betraf `middle`. Verglichen wird jetzt nur der **Teil vor dem ersten
  Komma**. Wer wieder eine Liste abgleicht, nimmt `latein-tests/pruef-caesar8.js` als
  Vorlage, nicht eine frisch geschriebene Normalisierung.

- `bedeutung.js` – zerlegt eine Bedeutungsangabe in ihre **Sinne** und sagt, ob zwei Einträge
  sich einen davon teilen (`LudiBedeutung.kollidiert`, `waehleDistraktoren`). Gebraucht von
  allen Spielen, die nach der Bedeutung fragen (Issa springt, Circus, Duell).
  **Wozu:** Die falschen Antworten wurden aus anderen Wörtern gezogen und nur nach dem TEXT
  verglichen. Neben *canere* („ertönen") stand deshalb „singen" (aus *cantāre*) als FALSCHE
  Antwort – obwohl *canere* genau das heißt. Wer es wusste, antwortete richtig und bekam
  „falsch". Aus dem Unterricht gemeldet (Oktober 2026) und der ärgerlichste Fehler überhaupt,
  weil er sich nicht erklären lässt.
  **Warum die Quote täuscht:** Es traf nur 0,2–0,8 % der Runden. Aber der Leitner-Kasten
  schiebt ein zu Unrecht als falsch gewertetes Wort auf **Rot**, und rote Wörter kommen
  häufiger dran – für das einzelne Wort wird daraus eine Schleife, die sich selbst am Laufen
  hält. Betroffen sein KÖNNEN 17 % der Wörter bis L12 und 27 % bis L35, darunter *clāmāre,
  vidēre, agere, manēre, quaerere*.
  Kommen keine drei sauberen Distraktoren zusammen, wird **weniger** zurückgegeben – nie
  aufgefüllt. Der Aufrufer nimmt dann ein anderes Wort.
  **`LudiBedeutung.waehleFalsche(ziel, auswahl, maxLektion, anzahl, alsText)`** ist der
  ganze Weg zu den drei falschen Antworten, an EINER Stelle – Circus und das Duell führten
  ihn vorher doppelt. Drei Regeln stecken darin, und alle drei sind gemessen:
  - **Wortart zuerst** (wie bisher), damit die Wortklasse die Lösung nicht verrät.
  - **Bei zu wenigen Artgenossen Öffnung auf alles schon BEKANNTE** (`lesson <=`
    `maxLektion`), nicht nur die gewählte Lektion. **Aus dem Unterricht gemeldet**
    (November 2026): „Bei Lektion 24 kommen in Circus Maximus und im Gladiatoren-Duell
    immer nur dieselben Vokabeln."
    **Die Ursache war nicht die FRAGE, sondern die ANTWORT.** L24 ist mit 14 Wörtern der
    kleinste Pontes-Topf und hat fünf Nomen – für ein Nomen bleiben vier Kandidaten für
    drei Plätze, macht **C(4,3) = VIER mögliche Antwortmengen**. Und der alte Rückfall auf
    den ganzen Topf feuerte nie, weil vier für drei ja reichen. Wer nach *proelium* gefragt
    wurde, sah jedes Mal dieselben vier Bedeutungen.
    Gemessen betraf das **244 von 1001 Wörtern (24 %)** bei Einzellektions-Auswahl, 154
    davon mit höchstens vier Mengen; im schlimmsten Fall gab es **genau EINE** – die vier
    Verben von L15 (*pellere, iacere, opprimere, mūtāre*), die vier Adjektive von L28, L30
    und L31, die Personalpronomina von L3. **Bei einer Lektions-SPANNE tritt es nicht auf**
    – und die Einzellektion ist im Unterricht der Normalfall.
    Der Vorschlag kam vom Fachlehrer und ist der bessere: Die falschen Antworten dürfen aus
    allem kommen, was die Klasse schon kennt. Damit bleibt die Wortart-Reinheit erhalten
    (Nomen gibt es bis L23 reichlich), und alter Wortschatz wird nebenbei wiederholt.
    **MIT SCHWELLE, NICHT PAUSCHAL** („wenn es nur so wenige Substantive gibt"): Ab acht
    gleichartigen Wörtern in der Auswahl gibt es C(7,3) = 35 mögliche Mengen, das reicht –
    große Lektionen bleiben deshalb **unverändert** (nachgemessen an L11: 39 Wörter, keine
    Öffnung). Geöffnet werden 47 % der Wörter bei Einzellektions-Auswahl.
  - **EIN PLATZ BLEIBT DER GEWÄHLTEN LEKTION RESERVIERT**, und das ist der Teil, den man
    beim ersten Anlauf übersieht. Öffnet man einfach auf alles Bekannte, kommen gemessen
    nur noch **1–3 %** der Distraktoren aus der aktuellen Lektion – die richtige Antwort
    wäre dann fast immer die **einzige, die nicht nach alter Lektion aussieht**, und ließe
    sich durch bloßes Wiedererkennen ausschließen, ohne das gefragte Wort zu kennen.
    Mit dem reservierten Platz sind es **33–35 %**, und **1001 von 1001 Wörtern** bekommen
    in über 95 % der Fälle einen Distraktor aus der eigenen Lektion. Dieselbe Sorgfalt wie
    beim Kastell, das seine Distraktoren in der GESTALT angleicht.
  **Das ZIELWORT bleibt unberührt**: Gefragt wird weiterhin nur, was in der gewählten
  Lektion steht – sonst wäre der Lektionsfilter hin.
  Nachher gemessen: L24 kommt auf **190–200 verschiedene Antwortmengen in 200 Ziehungen**
  (vorher vier), die vier L15-Verben auf 198–200 (vorher eine).
  **Issa ruft weiter `waehleDistraktoren` direkt** – es zieht ohne Wortart-Vorzug aus dem
  ganzen Topf und hatte das Problem nie (bei 14 Wörtern C(13,3) = 286 Mengen).
  - **`test-distraktoren.js` schließt die Lücke, durch die das überhaupt kam.**
    `test-antworten.js` prüft, was eine Schülerin SIEHT – aber nur für IssaJump und das
    Kastell. **Die beiden gemeldeten Spiele waren nicht abgedeckt.** Der neue Test prüft
    für jede Einzellektion vier Dinge: immer drei Distraktoren, keine zwei gleich
    aussehenden Antworten, wechselnde Mengen, und mindestens einer aus der gewählten
    Lektion. `gegenprobe-distraktoren.js` baut vier Schäden ein und findet alle.
  - **Die Vielfalt-Grenze im Test wird GEMESSEN, nicht gesetzt.** Erst stand dort eine
    feste Zahl, und der Test meldete neun Wörter aus L1 und L3 als Fehler – zu Unrecht: In
    Lektion 1 kennt die Klasse 43 Wörter, davon drei Konjunktionen, für *nam* KANN es keine
    zwölf Mengen geben. Der Test sammelt deshalb erst, welche Distraktoren überhaupt
    erreichbar sind, und verlangt nur, was davon möglich ist. **Ein Test, der dort Rot
    meldet, wo die Daten die Grenze setzen, erzieht dazu, Rot zu ignorieren.**
  - Dabei fiel ein zweiter veralteter Quelltext-Test auf: `test-bedeutung.js` suchte nach
    `LudiBedeutung.waehleDistraktoren` und meldete Circus und Duell als „bindet
    bedeutung.js ein, benutzt es aber nicht", sobald sie über `waehleFalsche` gingen. Eine
    Probe, die einen Funktionsnamen nennt, bricht beim Umbenennen, ohne dass etwas kaputt
    wäre.
  **`LudiBedeutung.fuer(eintrag, maxLektion)`** gehört dazu: Manche Wörter heißen in der
  LEKTÜRE etwas anderes als im Lehrgang. Siehe `meaningAb` unten.
  **`LudiBedeutung.eindeutigerTopf(pool)`** ebenso: Wörter, deren erste Bedeutungsangabe im
  Topf nur EINMAL vorkommt. Gebraucht von Bingo und Memoria – überall dort, wo ein Wort und
  eine Bedeutung einander zugeordnet werden und das Ergebnis nachprüfbar sein muss. Ohne
  die Siebung steht auf der Karte „rufen", aufgerufen wird *vocāre*, und die Kachel stammte
  von *clāmāre*. Gemessen kostet sie wenig: bis L12 fallen 42 von 386 Wörtern weg.
- `lessonFilter.js` – die Lektionsauswahl-Overlay-Komponente, von praktisch jedem Spiel genutzt.

## Aktive Spiele (Stand zuletzt)

- **CircusV.html** – reine Bedeutungsabfrage (Circus Maximus)
- **Duell.html** – Wortschatz-Duell, mehrere Fragetypen. Zwei Spielfelder übereinander,
  das obere auf dem Kopf – **das einzige Spiel, das seine Höhe selbst ausrechnet**.
  **Es verbucht seit November 2026 NICHTS** – kein Vokabelkasten, keine Kategorien, nur
  einen Vermerk „gespielt" für *Weitgereist*. Der Grund ist der Wettlauf: Je Frage
  antwortet nur die schnellere der beiden Personen. Ausführlich im eigenen Abschnitt
  weiter unten.
  **Die Regel: Die Spielfläche FOLGT dem sichtbaren Bereich, in beide Richtungen.**
  Dreimal ist hier dasselbe gemeldet worden („das Format stimmt auf dem iPad nicht"),
  und zweimal hat der Versuch, auf Nummer sicher zu gehen, es schlimmer gemacht:
  - **Ein pauschaler Abzug von 8 %** für eine Browserleiste, die gar nicht da sein muss.
    Die Annahme dahinter: Wenn `visualViewport.height` dasselbe meldet wie `innerHeight`,
    könne die Seite nicht wissen, ob eine Leiste im Weg steht. Das ist falsch – **auf iOS
    zieht `innerHeight` die Safari-Leisten bereits ab**, genau wie `visualViewport`; dass
    beide übereinstimmen, ist dort der Normalfall. Zu hoch gemacht hat die Seite nie
    `innerHeight`, sondern die CSS-Einheit `vh`, und die ist mit `svh` längst abgelöst.
    Gekostet hat der Abzug quer 65 px und hoch 86 px Spielfläche – gemessen.
  - **„Nur verkleinern, nie vergrössern".** Gut gemeint: Die sichere CSS-Höhe (`100svh`)
    sollte nicht von einer zu grossen Messung überschrieben werden. Nur **verdeckt der
    einmal gesetzte Inline-Stil den CSS-Wert**, und damit gab es keinen Weg zurück nach
    oben. Wer das iPad vom Quer- ins Hochformat drehte, behielt die 745 px des
    Querformats auf einem 1080 px hohen Schirm: **335 px, 31 % des Bildes, leere Wand**,
    beide Hälften oben zusammengeklebt. Das war der eigentliche Befund.
  **Die Lehre:** Ein Sicherheitsabschlag, den nichts wieder zurücknimmt, ist kein
  Sicherheitsabschlag, sondern ein dauerhafter Fehler. Wer der Messung nicht traut,
  braucht einen Rückhalt, der NACHMISST – hier die Dichte-Schleife: Sie verdichtet den
  Inhalt, solange eine Knopfreihe aus ihrer Hälfte **oder aus dem Fenster** ragt. Das
  wirkt nur, wenn etwas wirklich übersteht, und kostet sonst nichts.
  **Und dann das Aufziehen** (nachgereicht: „die Schülis zoomen oft rum, und das bricht
  das Spiel"). Das ist hier **kein Herumspielen, sondern die Bauart**: Zwei Finger auf
  dem Schirm sind der Normalfall – zwei Leute spielen gleichzeitig, eine oben, eine
  unten –, und Safari liest das leicht als Aufziehen.
  - **`user-scalable=no` hilft nicht. iOS ignoriert es seit Version 10.** Es steht in
    16 von 18 Dateien des Projekts und hat dort noch nie etwas bewirkt.
  - Beim Aufziehen meldet `visualViewport` die **vergrösserte Sicht**, also eine
    kleinere Höhe – bei doppelter Vergrösserung die halbe. Die wurde für die
    Bildschirmhöhe gehalten. Gemessen bei 810 px Schirm: **405 px bei 2×, 270 px bei 3×**.
    Das Spiel fiel also mitten im Zug auf die halbe Höhe zusammen.
  - **Der verfügbare Platz ändert sich beim Aufziehen gar nicht** – nur der Ausschnitt,
    durch den man schaut. Also wird in dieser Zeit nicht gemessen (`vv.scale > 1.01`),
    und die zuletzt gute Höhe bleibt stehen.
  - Dazu wird die Geste abgefangen: `gesturestart`/`gesturechange`/`gestureend` mit
    `preventDefault` (Safari-eigen, und Safari ist das Ziel), und `touch-action:
    manipulation` am Körper gegen das Doppeltippen. Vertretbar ist das, weil diese Seite
    ein Spielfeld ist und kein Text: Sie füllt den Schirm genau einmal, sie scrollt
    nicht, es gibt nichts heranzuholen. **Beides zusammen ist nötig** – auf Android
    greifen die gesture-Ereignisse nicht, und was man nicht verhindern kann, darf einen
    wenigstens nicht umwerfen.
  **Wie schlimm es zusammen war:** Die beiden Fehler griffen ineinander. Einmal
  aufziehen und wieder loslassen – und weil die Höhe nur sinken durfte, stand das Spiel
  danach **bis zum Neuladen auf 270 von 810 px**. Das ist der Zustand, den die Klasse
  beschrieben hat.
  Geprüft wird das alles in `test-duell-format.js` am Verhalten (acht Schritte: laden,
  drehen, zurückdrehen, Leiste herein, Leiste heraus, 2× aufziehen, 3× aufziehen,
  loslassen) **samt zwei Gegenproben** – eine je Fehler, denn die beiden sind
  verschieden. Der jeweils alte Stand wird testweise wieder eingebaut und muss
  durchfallen; er verliert beim Drehen genau die 335 px und beim Aufziehen genau die
  405/270 px, die im Browser gemessen wurden.
  **`test-layout.js` hielt bis dahin die umgekehrte Regel fest** („die Höhe darf nur
  verkleinern"). Eine Regel, die einen Fehler festnagelt, fällt nie von selbst auf – der
  Test war grün, während der Fehler im Unterricht stand.
  **Der Durchgang durch alle Vollbildspiele ist erledigt** (Oktober 2026): Das Abfangen
  steckt jetzt in `zoomsperre.js` und läuft in allen acht – die Fliegenklatsche hatte
  dasselbe Problem von der Bauart her (zwei Teams, zwei Finger), Bomba und das Bingo
  ebenso. Hier im Duell bleibt nur, was wirklich hierher gehört: die Messung, die sich
  vom Aufziehen nicht umwerfen lassen darf.
- **Principia.html** – Grundformen/Stammformen progressiv
- **IssaJump.html** – Jump-and-Run, Bedeutungsabfrage. Das beliebteste Spiel der Arena;
  drei Dinge daran sind gemessen und nicht geraten (September 2026, nach Rückmeldung
  des Fachlehrers):
  - **Ein Sprung trägt genau EINE Reihe.** Issa steigt 207 px – diskret gerechnet, die
    Schulformel sagt 202,5, und deshalb leitet `SPRUNGHOEHE` den Wert aus der Physik ab,
    statt ihn hinzuschreiben. Die Reihenabstände liegen bei **125–145**: eine Reihe hat
    62 px Luft, zwei Reihen fehlen 43 px. Vorher waren es 95–130, und damit schaffte ein
    Sprung zwei Reihen mal so und mal nicht – je nachdem, was der Würfel für die beiden
    Abstände ergeben hatte. Genau daher kam „man kann scheinbar eine Plattform
    überspringen, aber es reicht nicht ganz".
    **Der schlimmste Fall stand woanders:** Die erste gebaute Reihe hatte einen festen
    Abstand von 100 px zur Startplattform. Zwei davon sind 200 – weniger als ein Sprung.
    Gefunden hat das der Test, nicht das Lesen.
  - **Nach einer falschen Antwort setzt Issa auf der RICHTIGEN Plattform derselben Reihe
    auf.** Vorher fiel sie von der falschen weiter und landete oft gleich noch einmal
    daneben – und sie bekam nie zu sehen, welche die richtige gewesen wäre. Dazu gehört
    eine zweite Sperre: Eine Reihe wird **genau einmal** beantwortet
    (`beantworteteReihen`), sonst zählte das zweite Aufsetzen als zweite Antwort.
  - **Zwei Gegenstände, beide römisch und beide mit einem Grund.**
    `scutum`: Zehn Sekunden lang kostet eine falsche Antwort kein Herz – er schützt das
    SPIEL, nicht das Lernen: Was falsch war, geht trotzdem als falsch in den
    Vokabelkasten, sonst ließe sich Fortschritt erkaufen. Gegen den Sturz aus dem Bild
    hilft er nicht.
    `catapulta`: **469 px, drei Reihen – also über ein Antwort-Feld hinweg. Eine Frage
    fällt aus, und genau das ist die Belohnung** (Entscheidung des Fachlehrers: dem
    Lerneffekt schadet eine übersprungene Frage nicht).
    Zwei Anläufe davor waren zu zaghaft und beide im Unterricht durchgefallen: Erst warf
    der Katapult genau **auf** das Antwort-Feld – man kam an, ohne geschaut zu haben,
    wohin, und verlor ein Herz. Dann auf die neutrale Reihe direkt darunter – sauber,
    aber ohne Gewinn, weil die dafür eingeschobene Reihe genau das kostete, was der Wurf
    sparte.
    Die 469 px sind nicht frei gewählt: Drei Reihen sind höchstens 435 auseinander, vier
    mindestens 500. Der Wurf endet also immer auf einer **neutralen** Reihe.
    Eine überflogene Reihe gilt als durch (`handlePlatformLanding` streicht beim Aufsetzen
    alle Antwort-Reihen unterhalb) – sonst zeigte die Anzeige weiter deren Wort, obwohl es
    nicht mehr zu erreichen ist. Gezählt wird dafür nichts: Eine übersprungene Frage ist
    weder richtig noch falsch.
    `test-issa.js` prüft, **worauf** der Wurf endet, nicht nur wie weit er trägt.
    Beide Gegenstände sind vorerst mit Canvas gezeichnet (rundes Scutum mit Buckel,
    Onager mit Wurfarm); Bild-Assets können an dieselbe Stelle wie die Plattformen.
    Häufigkeit nach dem ersten Klassentest halbiert: 11 % (Katapult) und 8 % (Scutum)
    je passender Reihe, also rund alle siebzehn Reihen ein Fund.
  - **DER DURCHLÄSSIGE BODEN: VERSUCHT UND NACH ZWEI TAGEN ZURÜCKGENOMMEN**
    (4.–6. November 2026). Gemeldet hatte der Fachlehrer: „man kann gar nicht abstürzen,
    der Boden ist undurchlässig"; Maßstab war **Doodle Jump**, wo man verliert, sobald
    man unten aus dem Bild fällt. Der Befund war richtig, `loseLife()` war toter Code –
    **die Lösung war es nicht.** Sie steht vollständig im Commit `dc83825`; was unten
    gemessen ist, gilt weiter und ist der nächste Anlauf wert.
    - **WORAN SIE GESCHEITERT IST, und das ist der eigentliche Eintrag hier:** Die Regel
      nahm jede DRITTE Reihe aus dem Turm (die beantworteten Antwort-Reihen). Reihen
      liegen 125–145 px auseinander, **ein Sprung trägt 207** – über einer
      weggefallenen Reihe klaffte also eine Lücke von zwei Abständen, **250 bis 290 px.**
      Aus dem Unterricht: „Nachdem die Kinder durch zuvor ausgeblendete Plattformen
      weiter runtergefallen waren, wurden sie vom unteren Rand aufgefangen, aber es war
      keine erreichbare Plattform mehr da, von der aus sie wieder nach oben hätten
      springen können." Nachgemessen: **27 % aller Übergänge im Turm waren
      unüberwindbar** (51 von 187, weiteste Lücke 284 px). Issa saß unten fest, bis die
      Herzen alle waren.
    - **DIE REGEL „ein Sprung trägt genau EINE Reihe" IST DER GRUND, WARUM DER BODEN
      GESCHLOSSEN IST.** Beides zusammen geht nicht: Wer Reihen entfernt, muss die
      übrigen enger setzen – also die Sprungphysik oder die Reihenabstände mit ändern,
      nicht nur die Durchlässigkeit. Diese Kopplung stand nirgends, und genau sie ist
      beim Bauen übersehen worden.
    - **WARUM VIERZIG TESTS ES NICHT FANDEN:** Es gab keine Ausnahme, keine ungültige
      Zahl, keinen roten Banner. Das Spiel lief einwandfrei weiter und war trotzdem
      unspielbar. `test-issa-lauf.js` fragt „wirft es?", `test-antworten.js` fragt „zeigt
      es etwas Falsches?" – **„führt es irgendwohin?" hat keiner gefragt.** Die Probe
      dafür steht jetzt in `test-issa.js` und bleibt, obwohl die Regel weg ist: Sie
      prüft, dass über jeder Ebene die nächste in `SPRUNGHOEHE` liegt (heute 0 von 260
      Stellen zu weit, weiteste Lücke 145 px). **Die Gegenprobe musste umgebaut werden:**
      Erst maß sie nur die Stelle, auf der Issa nach dem Sturz steht – das traf den
      Schaden in 1 von 40 Läufen, eine Gegenprobe, die meistens grün bleibt, ist keine.
      Jetzt prüft sie jede Stelle im Turm und findet 51 von 187.
    - **Der Erklärtext auf dem Startbild ist trotzdem berichtigt geblieben.** Er behauptete
      seit September fälschlich „Eine falsche Plattform lässt Issa durchfallen" – sie setzt
      auf der RICHTIGEN Plattform auf. Das war ein eigener Fehler und hat mit dem Boden
      nichts zu tun. **Kein Test liest Prosa.**

    Was damals gemessen wurde und weiter gilt:
    - **Gemessen, woran es lag:** Eine Antwort-Reihe sind VIER Plattformen à 88 px auf
      400 px Breite. Die größte Lücke misst **19,6 px**, Issa ist **34 px** breit –
      durch **0 von 136** Reihen passte sie. Jede dritte Reihe war ein geschlossener
      Boden quer durchs Bild. Von 600 freien Fällen aus dem Turm kamen **4 %** unten
      heraus; alle 282 Stürze in echten Läufen lagen im **Startbereich**, wo unter der
      Startplattform nichts liegt.
    - **SCHMALERE ANTWORTPLATTFORMEN SIND NICHT DER WEG**, und das ist durchgerechnet:
      bei 48 px (gut der Hälfte) passt Issa durch **14,8 %** der Breite, bei 56 px durch
      8,2 %, bei 72 px durch 0,1 %. Eine neutrale Reihe (66 px, EINE Plattform) lässt sie
      zu **82 %** durch. **Vier lesbare Antworten nebeneinander können also kein
      Doodle-Jump-Boden sein** – die Beschriftung ist im Median 62 px breit, bei p90
      88 px, und 68 der 663 Bedeutungen ragen schon heute über ihre Plattform hinaus.
      Die Beschriftung muss zur Landefläche passen: Wer auf ein Wort zielt, das breiter
      ist als seine Plattform, fiele sonst trotz richtiger Wahl hindurch.
    - **Der damalige Weg war, es über die ZEIT zu lösen statt über die Breite:** Eine
      Reihe trägt nur, solange ihre Frage offen ist; danach blendet sie aus (75 Bilder,
      aus der Sprungbahn abgeleitet) und ist weg. Das hat gewirkt – **28 % der freien
      Fälle endeten unten aus dem Bild statt 0 %** – und es hat eben dadurch den Turm
      zerlegt. Ein Sturz kostete ein Herz, nicht sofort den Lauf.
    - **Meine Simulation hat die Sackgasse nicht gesehen, und sie hätte es können.** Sie
      meldete „1 bis 5 von 60 Läufen enden am Sturz" und zählte einen Lauf, in dem Issa
      unten festsitzt, als „noch offen" statt als Befund. Dazu steht im Buch schon der
      Satz „Ein Kind steuert schlechter als diese Simulation" – richtig, aber zu
      harmlos: Das Problem war nicht die Steuerung, sondern die Geometrie.
    - **Für einen nächsten Anlauf** bliebe von den Messungen oben der harte Teil: Vier
      lesbare Antworten nebeneinander können kein durchlässiger Boden sein. Wer es
      wieder versucht, muss zuerst die **Reihenabstände** anfassen, nicht die
      Durchlässigkeit – und `test-issa.js` prüft seitdem, dass der Turm dabei
      begehbar bleibt.
  - **KEIN Pergament um dieses Spielfeld**, anders als bei allen anderen Spielen. Der
    Bogen hält dort Text, hier hielte er ein Bild – Mehrwert null, Kosten 14 % Spielhöhe
    im Querformat (gemessen). Dazu kam ein Nebeneffekt, der nicht offensichtlich ist:
    Das `filter: drop-shadow` des Pergaments macht aus jedem `position: fixed` darin ein
    `absolute`. Damit sassen die Steuerpfeile wieder auf der Bühne statt am
    Bildschirmrand, obwohl die Querformat-Regel sie längst hinausgeschickt hatte.
  - **Eine Stelle für neue Reihen** (`baueNaechsteReihe()`). `resetGame()` hatte eine
    eigene Schleife und bekam die Zusatzreihe hinter einem Katapult nicht mit – die
    Katapulte des Startbildschirms warfen deshalb weiter aufs Antwort-Feld.
  - **Die Wiederholungsrunde endet an dem, was AUSSTEHT – nicht an einer Zahl.**
    Aus dem Unterricht gemeldet (September 2026): „Irgendwann waren keine Vokabeln mehr, nur
    noch Springen." Die Runde endete nach `LudiReview.offen(wdh)` Antworten. Wer eine
    Antwort-Reihe **übersprang**, erreichte diese Zahl nie: Die überflogene Reihe gilt als
    durch (`handlePlatformLanding` streicht alles darunter), **gezählt wurde sie nicht**. War
    die Warteschlange danach abgebaut, wuchs nur noch neutraler Boden nach – ein Lauf ohne
    Ende. Der Weg dorthin war der Katapult, der ja genau über ein Antwort-Feld hinwegträgt.
    Zwei Dinge dagegen, beide nötig:
    - **In der Wiederholung gibt es keine Gegenstände.** Aus demselben Grund wie die ruhenden
      Herzen: Das Spiel ist entschieden, wiederholt wird nur noch. Der Katapult überspränge
      genau die Frage, die man nochmal sehen soll, und das Scutum schützt vor einem
      Herzverlust, den es dort gar nicht gibt.
    - **`wiederholungFertig()`** statt eines Zählers: fertig ist, wenn kein Wort mehr in der
      Warteschlange steht UND keine offene Antwort-Reihe mehr auf dem Schirm ist. Geprüft wird
      auch direkt nach dem Streichen der passierten Reihen – sonst bliebe ein Aufsetzen auf
      einer NEUTRALEN Plattform unbemerkt, und genau dort endet der Katapultwurf.
    **Die Lehre:** Zwei Zahlen, die zusammenpassen müssen, passen irgendwann nicht mehr
    zusammen. `reviewAnswered` ist deshalb ersatzlos weg – was aussteht, steht in den
    Plattformen selbst. `test-issa.js` prüft beides mit Gegenprobe.
  - **Die erreichte Höhe ist eine zweite Bestleistung** (September 2026, von Schüler:innen
    gewünscht). Sie steht im Hauptmenü auf der Karte („🏆 1420 m hoch · Vokabeln 38/45") und
    trägt die Trophäe *Himmelsstürmerin* (200 / 500 / 1000 / 2000 m).
    - **Warum ein eigenes Fach und nicht `bestScore`:** `bestScore` ist im ganzen Projekt die
      Lernquote, und Hauptmenü wie Trophäenseite lesen sie als „richtig von gesamt". Eine Höhe
      hätte dort keine Bezugsgröße und käme als „142 / 45" heraus. Dafür gibt es
      `LudiProgress.recordBest(gameId, name, wert)` / `getBest(...)` mit dem Fach `bests`.
    - **Sie ist trotzdem eine ehrliche Lernmarke**, anders als Silentiums Stille: Höher kommt
      nur, wer trifft – drei Herzen enden den Lauf. Eine Antwortreihe liegt je drei
      Plattformreihen auseinander, also rund 40 Meter; 200 m sind etwa fünf Wörter am Stück,
      2000 m etwa fünfzig.
    - **Nicht aus der Wiederholungsrunde.** Dort kosten Fehler kein Herz, Issa könnte also
      beliebig steigen. Heute ist der Zweig ohnehin unerreichbar (`endGame()` läuft nur über
      die Herzen, und `startReview()` setzt den Zähler auf null) – die Sperre steht da, damit
      das so bleibt.
    - **Gefundener Fehler, der leicht wiederkommt:** `saveGameResult()` baut den Spieleintrag
      NEU. Die frisch gespeicherte Höhe war damit nach der nächsten Runde wieder weg. Wer dort
      ein Feld ergänzt, muss es in der Übernahmezeile mitnennen. Gefunden vom Test, nicht beim
      Lesen.
  - **Die Wortart-Zähler laufen jetzt mit** (`Substantiv`/`Verb`/`Adjektiv`) – der offene Punkt
    von weiter unten ist damit erledigt. Wie in den fünf anderen Spielen laufen sie **auch in
    der Wiederholung** weiter, während der Vokabelkasten dort ruht.
  - **Trophäen werden gesammelt und erst am Rundenende gezeigt**, nicht als Einblendung während
    des Laufs. In einem Spiel, das von Reaktion lebt, kostet ein Popup mitten im Sprung genau
    das Herz, das es feiern wollte. IssaJump bindet deshalb `achievementToast.js` gar nicht ein.
  - **Der Fehlerbanner hat sich bezahlt gemacht** – hier kam der `keys`-Fehler mit
    Zeilennummer herein statt als „bei Issa kommen Fehler". Er steckt seit Oktober 2026
    in `fehlerbanner.js` und läuft auf **allen** Seiten; die eigene Fassung hier ist weg.
- **IssaCurrit.html** – **Issa currit** (November 2026). Ein Laufspiel von links nach rechts:
  Issa läuft von selbst, man springt über Amphoren und duckt sich unter Markisen, und vor
  jedem Tor wird die Zeit langsam – dann hat man ein kurzes Fenster für die Antwort.
  **Richtig macht schneller, falsch macht langsamer; die Herzen kosten nur die Hindernisse.**
  Gewertet wird die **Strecke**, der Lauf dauert 90 Sekunden. Nutzt `fragen.js`, fragt also
  Bedeutung, Nomenform, Verbform und Stammform im Wechsel. Bilder in `assets/issacurrit/`.
  - **DAS SPIELBAND FÜLLT DEN SCHIRM NICHT, und daran hängt das ganze Spiel.**
    Es hat ein **festes Seitenverhältnis von 3,2 : 1**, Issas Rahmen ist 30 % der Bandhöhe,
    sie steht bei 22 % der Breite. Daraus folgt ein **Anlauf von 8,3 Issa-Breiten – auf
    jedem Gerät gleich**, und darunter bleibt Platz für die Frage.
    **Warum:** Füllte das Band den Schirm, hätte das **iPad im Hochformat nur 3,4
    Issa-Breiten** Anlauf (gemessen, `probe-tempo.js`). vmax fiele auf 4,3 m/s, der
    Geschwindigkeitsbereich wäre zu schmal, und die **Trennschärfe bräche vollständig
    zusammen** – die Strecke sagte dann nichts mehr über das Latein. Das häufigste
    Schulgerät hätte das Spiel zerstört.
  - **DER TREFFERKASTEN IST FEST JE ZUSTAND, nicht die Sprite-Box.** Die Laufhöhe schwankt
    über den Bildzyklus um **14 Punkte** (209 bis 243 px) – hinge der Kasten am Bild,
    gelänge derselbe Sprung auf `lauf1` und scheiterte auf `lauf4`. Das ist die
    IssaJump-Lehre („ein Sprung trägt genau EINE Reihe") in neuem Gewand.
  - **GEMESSEN WIRD DER KOPF, NICHT DER SCHEITEL** – und das dreht die erste Messung um.
    Die Bounding Box sagte „Ducken spart nur 9 %", weil beim Ducken die **Rute** der
    höchste Punkt ist. Am Kopf gemessen sind es 23 Punkte:

    | | Kopf | Rute |
    |---|---|---|
    | laufend (niedrigstes Bild) | **0,874** | – |
    | geduckt | **0,644** | 0,747 |

    Die Markisen-Durchfahrt liegt bei **0,759**, also **11,5 Punkte** von jedem Kasten
    entfernt. Die geduckte Rute liegt mit 0,747 **darunter** – sie streift nicht einmal.
    Ein Fellschweif an einer Markise wäre ohnehin kein Sturz.
  - **DIE STRECKE MUSS LATEIN MESSEN, NICHT REFLEXE.** Gemessen (`probe-lauf.js`): Bei
    **8 % Hindernistreffern je Sekunde** enden 57–81 % der Läufe an den Herzen, und dann
    steht ein starker Schüler (p10 = 190 m) schlechter da als ein schwacher im Median
    (292 m). Bei **1 %/s** sind es 1–2 %. Der Lauf soll an der **Uhr** enden.
  - **DAS TEMPO KOMMT AUS DER SICHTWEITE**, nicht aus dem Gefühl: 8,3 F Anlauf bei 0,8 s
    Reaktionszeit ergeben **vmax = 10,4 m/s**; vmin 2,4, Start 3,6, Bonus +0,32 (mit
    Strähne bis ×2), Malus −0,64. Gemessene Strecken bei Trefferquoten von 40/60/80/95 %:
    **231 / 296 / 381 / 462 m**.
  - **DIE NACHBARBÄNDER ÜBERLAPPEN, und das ist die Grenze der Bauart.** Median(80 %) =
    351 m gegen p90(60 %) = 352 m. **Zwei Bänder auseinander trennen sauber**
    (Median 95 % = 404 > p90 60 % = 352; Median 80 % = 351 > p90 40 % = 286). Weiter
    aufspreizen ginge nur über eine größere Geschwindigkeitsspanne, und die verbietet die
    Reaktionszeit. **Das steht hier als gemessene Grenze, nicht als Einstellfehler** – an
    einer verrauschten Schwelle zu drehen, bis sie kippt, wäre Selbstbetrug.
  - **Das Antwortfenster wird GERECHNET, nicht gesetzt**, wie Bombas Kartenuhr:
    `1,8 s Denkzeit + Wörter/3`, gedeckelt auf 3,0 bis 5,5 s. Gemessen über 6000 echte
    Fragen (`probe-fenster.js`): 3,5 s für eine Stammform, 3,8 für Bedeutung und
    Nomenform, **4,8 für eine Verbform** – deren Labels sind im Median 28 Zeichen lang.
    **Abgelaufen zählt wie falsch** (dieselbe Regel wie in Bomba: ohne sie lohnte sich
    Trödeln).
  - **DER FEHLER, DEN ERST DER BROWSER GEFUNDEN HAT: ES GAB GAR KEINE HINDERNISSE.**
    Der Torabstand stand zuerst in **Metern** (13,6 m), der Schutzbereich um ein Tor bei
    ±9 m – **die Schutzbereiche überlappten lückenlos, es konnte nie eines gesetzt
    werden.** Die Herzen wären toter Code gewesen, wie `loseLife()` in IssaJump.
    - **Die Ursache liegt tiefer als die Zahl:** Bei festem Meterabstand kommen die Tore
      mit steigendem Tempo immer schneller – bei vmax blieben **1,3 Sekunden** Lauf
      zwischen zwei Toren. Der Abstand steht deshalb jetzt in **Sekunden Laufzeit**
      (5 s), und die Torstelle wird aus dem aktuellen Tempo gerechnet.
    - **Meine Wirtschaftssimulation hat das nicht gesehen, und sie hätte es können.** Sie
      maß Strecke und Trennschärfe und fragte nie, **ob überhaupt Platz zum Laufen ist**.
      Dieselbe Lehre wie beim durchlässigen Boden: „führt es irgendwohin?" hat keiner
      gefragt. Nachher (`probe-platz.js`): **11,8 Fragen, 61 s Laufzeit, 25 Hindernisse**
      je Lauf, 2 % enden an den Herzen.
    - `setzeTor()` räumt beim Setzen Hindernisse im Schutzbereich weg – sie wurden gesetzt,
      als es dieses Tor noch nicht gab. Ohne das gälte die Regel nur für bekannte Tore.
  - **EIN HINDERNIS KOSTET EIN HERZ UND SONST NICHTS.** Hier stand zuerst zusätzlich
    `v * 0,7`. Doppelt bestraft – und vor allem nicht durchgerechnet: Die Wirtschaft ist
    darauf gebaut, dass die Strecke am Latein hängt. Ein Tempoabzug schöbe das Ausweichen
    zurück hinein.
  - **ERLEDIGT mit dem Umbau im Dezember 2026** (es gibt keine Runde im Spiel mehr, also
    auch keine zwei Zeiger). Die Lehre bleibt aufgeschrieben, weil die Fehlerart
    wiederkommt: **`LudiReview.start()` LIEFERTE DEN ERSTEN GEGENSTAND SELBST**, und `naechste()` zählte
    den Zeiger **vorher** hoch. Wer gleich `naechste()` ruft, überspringt die erste
    Wiederholungsfrage – bei einer Ein-Wort-Liste endet die Runde sofort und ohne eine
    einzige Frage. Gefunden von `test-wiederholung.js`, nicht beim Lesen. **Wer das nächste
    Spiel mit Wiederholungsrunde baut, liest diesen Absatz.**
  - Weitere Entscheidungen, jede mit Grund: **Trophäen erst am Rundenende** (ein Popup
    mitten im Sprung kostet genau das Herz, das es feiern wollte – deshalb bindet die
    Seite `achievementToast.js` gar nicht ein, wie IssaJump); **Steuerknöpfe und Antworten
    stehen gleichzeitig da** und tauschen nicht die Plätze; **kein Hindernis im
    Torschutz**, weil während des Fensters geantwortet und nicht ausgewichen wird; und
    ein **Ersatz-Zeichenkontext**, falls `getContext('2d')` null liefert – eine weiße
    Seite wäre das Schlimmste, und die Tests prüfen die Regeln damit kopflos.
  - **DER MASSSTAB: DIE WAND WAR ZEHNMAL ZU KLEIN** (November 2026, vom Fachlehrer
    gemeldet: „sollte wirklich 1:1 zu Issa passen"). Gemessen an einem Maß, das jeder
    kennt – der Ladentür:

    | | alte Kulisse | realistisch | neue Kulisse |
    |---|---|---|---|
    | Ladentür, in Issa-Höhen | **0,7×** | ~7× | läuft oben aus dem Bild |

    **Eine Ladentür war niedriger als der Hund.** Hochskalieren half nicht: Für 7× hätte
    das 544 px hohe Bild auf 2800 px gezogen werden müssen, Faktor 5,2 – das sieht man
    einer Strichzeichnung an. Also neu generiert.
    - **DAS BAND IST NUR 3,33 ISSA-HÖHEN HOCH**, über dem Boden 2,82. (In meinem
      Messskript stand `BAND_IN_F = 3.2 / 0.30` – aber 3,2 ist das **Seitenverhältnis**,
      keine Höhe; heraus kamen 10,7 statt 3,33. Eine Konstante, die nach einer Höhe
      aussieht und keine ist, führt genau dahin.)
    - Daraus folgt der Zuschnitt: Das neue Bild zeigt **gar kein ganzes Haus**, sondern
      den Streifen auf Hundeaugenhöhe – Türlaibung, rotes Sockelband, Quaderschicht,
      Gehweg, Bordstein, Gosse. **Dass die Tür oben aus dem Bild läuft, IST der
      Maßstab**, kein Fehler am Bild.
    - **Die Gehweglinie des Bildes ist die Bodenlinie** (`BODEN_ANTEIL = 0.849`, am
      fertigen Bild gemessen). Damit sind Bordstein und Wasserrinne des Bildes der Belag,
      und der gemalte braune Streifen samt Pflasterfugen ist ersatzlos weg – er wäre eine
      zweite Antwort auf dieselbe Frage.
    - **Jede zweite Kachel wird gespiegelt.** Eine Kachel ist 16,7 m breit, bei 10 m/s
      also alle 1,7 s dieselbe Wand; gespiegelt verdoppelt sich die Periode, ohne ein
      größeres Bild.
  - **DER MASSSTAB ENTSCHEIDET ÜBER DIE HINDERNISSE MIT**, und das ist der Teil, den man
    beim Bestellen des Bildes übersieht. Die Durchfahrt steht mit **0,759 Issa-Höhen**
    fest (sie folgt aus den Trefferkästen). Neben einer Tür von sieben Hundehöhen wäre ein
    Marktstand auf Menschenmaß daneben **Puppenmöbel** – 0,76 von 7 sind 11 % der Türhöhe,
    also ein Stand von 24 cm. Deshalb sind es jetzt Dinge, unter die ein Hund wirklich
    durchschlüpft und über die er wirklich springt:
    - **Der Tuchsaum eines Markttisches.** Das Tuch hängt fast bis zum Boden – bei echten
      Markttischen ist das so –, und sie schlüpft unten durch. Der Tisch selbst darf dabei
      ruhig menschengroß sein.
    - **Ein flacher Korb** statt des Amphorengestells: 0,60 Issa-Höhen ≈ 19 cm, und ein
      Gestell mit stehenden Amphoren sähe in dieser Größe wieder nach Puppenstube aus.
    - Die Schlüssel heißen deshalb `korb` und `stand`, nicht mehr `amphoren` und
      `markise`: **Ein Schlüssel namens `markise`, der einen Tisch zeichnet, ist genau die
      Sorte Drift, gegen die der Rest dieses Buches argumentiert.**
  - **DAS GENERIERTE BILD HATTE EINE QUERSTREBE**, die ich im Prompt nicht ausgeschlossen
    hatte („nur die beiden Beine berühren den Boden" reichte nicht). Sie saß bei 13–21 %
    der Objekthöhe, also mitten in der Lücke. Nähme man sie als Duck-Linie, müsste der
    Stand **6,3 Issa-Höhen** hoch sein – das Band hat über dem Boden 2,82. Entfernt wird
    sie in `scratchpad/strebe-raus.js`, und zwar zwischen den **Innenkanten der Beine**,
    die je Zeile gemessen und dazwischen linear geführt werden.
    **Der erste Versuch hat die Beine mitgeschnitten:** Ich bin vom Rahmenrand nach innen
    gelaufen – aber der Rahmen wird von der **Tischplatte** bestimmt, die Beine stehen
    weiter innen. Richtig ist, die zusammenhängenden deckenden Streifen der Zeile zu
    suchen; der erste ist das linke Bein, der letzte das rechte.
  - **Alle Maße kommen aus den FERTIGEN Dateien** (`scratchpad/konstanten.js`), nicht aus
    den Vorlagen: `freistellen.js` beschneidet auf den Inhalt, dabei ändern sich die
    Verhältnisse. Stand 800×486, durchgehende Öffnung bis 42,6 % → `STAND_H = 1.78`,
    `STAND_B = 2.93`, Saum landet auf 0,759. Korb 600×292 → `KORB_H = 0.60`,
    `KORB_B = 1.23`.
  - **Der Dunkelverlauf am Wandfuß bleibt nötig, auch mit der neuen Wand** – gegengeprüft,
    indem er abgeschaltet und neu gemessen wurde: **ohne ihn 1,75 / 1,36 / 1,21 / 1,24**,
    mit ihm 6,54 / 5,02 / 3,77 / 3,39. Die neue Wand ist auf Issas Höhe heller als sie
    aussieht (Türlaibungen und heller Stein).
  - **DER SPRUNG TRUG NICHT ÜBER DEN KORB – beim langsamsten Tempo war er unüberwindbar.**
    Gefunden daran, dass die Hindernis-Probe in **3 von 5 Läufen** rot wurde; nachgesehen
    waren **alle 30 Treffer der Korb, und sie jedes Mal in der Luft**.
    - **Die Bedingung ist nicht „hoch genug", sondern „lange genug oben":**
      `Zeit über h = Flugzeit · √((Scheitel − h) / (2·Scheitel))`. Mit den alten 1,10 / 0,85
      waren das **0,405 s**; die Querung braucht `(Korbbreite + eigene Breite) / v`, bei
      `V_MIN` = 2,4 also **0,804 s**. Dieselbe Klasse wie die 27 % unpassierbaren Übergänge
      in IssaJump – und wieder hat es keine Ausnahme gegeben, nur ein Spiel, das sich nicht
      gewinnen lässt.
    - **Keine Sprungeinstellung allein rettet das** (`probe-sprung.js`, sieben Varianten):
      Bei 2,4 m/s ist die Querung schlicht zu lang. Ab **3,7 m/s** hat dieselbe Physik
      +0,188 s Reserve – das Problem saß allein am untersten Ende der Spanne.
    - Deshalb **drei Änderungen zusammen**: Scheitel 1,10 → **1,35**, Flugzeit 0,85 →
      **1,15 s**, und `V_MIN` 2,4 → **3,0**. Dazu trifft der Korb **schmaler, als er
      gezeichnet ist** (`KORB_TREFFER_B` 0,86 von 1,23) – was über den Rand hängt, Trauben
      und Weinblätter, ist Beiwerk und nicht Korb. Reserve jetzt 17 %.
    - **Der höhere Boden kostet die Wertung fast nichts** (nachgerechnet): Die Trennung
      hält an beiden Rändern, nur das schwächste Band kommt von 183 auf 212 m p10 – ein
      schwacher Lauf trägt etwas weiter, also die harmlose Richtung.
    - `HIND_ABSTAND_MIN` musste mit auf **14 m**: Die Sprungweite bei Höchsttempo ist
      10,4 × 1,15 = 12,0 m, plus Hindernis und eigener Kasten 13,5.
    - **Der Steuermann im Test setzte den Scheitel an den EINTRITT statt in die Mitte**
      (`+ h2`). Über dem Hindernis war sie damit schon wieder unten. Eine Zeile, und sie
      sah aus wie eine Sicherheitsreserve.
  - **DIE AUFGABE STEHT JETZT OBEN UND GROSS, das Wort darunter** (aus dem Unterricht
    gemeldet: „bei einer Aufgabe steht *dare* und dann ganz klein darunter *Perfekt*, das
    kann man in der kurzen Zeit nicht schnell genug wahrnehmen und ist außerdem fast schon
    etwas ungenau"). Beide Vorwürfe trafen zu, und es waren drei verschiedene Fehler:
    - **Die Bedeutungsfrage hatte GAR KEINE Aufgabenzeile** (`zusatz: ''`). Zwischen
      Formfragen gemischt ist das eine Zumutung: Die Art wechselt, die Aufgabe ist nicht zu
      sehen. Jetzt „Bedeutung".
    - **„Perfekt" allein ist ungenau** – gefragt ist die 1. Person Singular (*dare → dedī*).
      Jetzt „Perfekt, 1. Person Singular", geschrieben wie die Verbform-Labels, damit beide
      Fragearten gleich zu lesen sind. **Die Kategorie bleibt `'Perfekt'`**: Sie ist die
      Trophäen-Kennung und darf sich nicht mit der Beschriftung ändern.
    - **Die Hierarchie war umgekehrt**: Aufgabe 17 px unter einem Wort von 34. Jetzt die
      Aufgabe in Porphyr, Versalien, gesperrt, **23 px über dem Wort mit 40**. Gemessener
      Kontrast auf der Tafel: Aufgabe **5,39**, Wort **10,3**.
    - Geprüft wird **am Schirm**, nicht an `fragen.js`: Dass das Modul ein Label liefert,
      nützt nichts, wenn die Seite es nicht anzeigt.
  - **DIE TORE SIND BÖGEN – und zwar `assets/ui/bogen.png`, nicht gezeichnet.** Hier
    standen erst zwei rote Balken (sahen aus wie ein Baugerüst), dann ein von Hand auf die
    Leinwand gemalter Bogen mit Keilsteinfugen. **Den gab es im Projekt längst**, mit
    Keilsteinen, Schlussstein und Kämpferplatten – gemalt war er bloße Doppelarbeit in
    schlechter. Gefragt hat danach der Fachlehrer („haben wir nicht Assets für die
    Bögen?"), und die Antwort war ja.
    - Die **Öffnung des Bildes ist durchsichtig** (nachgemessen), sie läuft also wirklich
      hindurch; die Pfeiler stehen außen, lichte Weite 63 % der Bildbreite.
    - Höhe **2,6 Issa-Höhen** bei 2,82 sichtbaren – der Bogen steht frei und stellt die
      Gasse nicht zu. Ein **benutztes** Tor bleibt stehen und wird nur blasser.
    - **Die Lehre, und sie hat mich heute zweimal erwischt:** Vor dem Zeichnen in
      `assets/ui/` nachsehen. Dort liegen neben dem Bogen auch Säule, Kapitell, Amphore,
      Lampe, Lorbeer, Mäander, Marmor, Porphyr und die Wachstafel.
    - **FREIGESTELLT, weil das Original im Mauerwerk steckt** (gewünscht: „sodass er nicht
      mehr im Mauerwerk eingebaut ist"). `assets/ui/bogen.png` ist ein Rechteck aus
      Quadern mit einer Öffnung – mitten in der Gasse sah das aus wie ein Stück Wand, das
      jemand hingestellt hat. Die freigestellte Fassung liegt als
      `assets/issacurrit/tor_bogen.png`; **das Original bleibt unangetastet, Arcus.html
      benutzt es viermal.**
    - **Geschnitten wird nach dem ABSTAND ZUR ÖFFNUNG, nicht entlang eines Kreises.**
      Gemessen steigt der Bogen **119 px über eine halbe Spannweite von 180** – ein
      Segmentbogen, kein Halbkreis. Ein Kreisschnitt läge daneben. Der Abstandsschnitt
      (`scratchpad/bogen-freistellen.js`) folgt der echten Form, wie krumm sie auch ist:
      Flutfüllung der Durchfahrt (begrenzt auf `y ≤ Unterkante`, sonst läuft sie unter den
      Pfeilern hindurch und füllt das ganze Bild), dann eine Distanztransformation, dann
      alles über 110 px weg.
      Drei Dicken nebeneinander angesehen: 85 zu zart, **110 richtig**, 135 lässt oben
      Mauerreste stehen.
    - **Die Schnittkante wird dunkel nachgezogen** – sonst sieht sie aus wie abgerissen
      statt wie gebaut.
    - **DREI AUFRÄUMSCHRITTE, die man sonst vergisst**, alle am fertigen Bild gemessen:
      1. `sharp.trim()` vergleicht mit der **Eckfarbe**, nicht mit dem Alpha – es ließ 25
         leere Zeilen stehen, und der Bogen wurde dadurch 5 % kleiner gezeichnet als
         angegeben.
      2. Darüber lag ein **unsichtbarer Schleier** (Alpha 1–7) aus dem weichen Schnitt. Er
         ist nicht zu sehen, vergrößert aber den Rahmen und damit den Maßstab.
      3. Im Bild steckten **43 zusammenhängende Teile**: der Bogen und **42 lose
         Mauerreste**. Behalten wird der größte – was abgetrennt ist, ist per Definition
         Rest. Danach 600×426 statt 600×464.
  - **DIE AUFGABE LIEGT AUF EINER SCHRIFTROLLE, DIE ANTWORTEN AUF PERGAMENT**
    (gewünscht vom Fachlehrer). Dieselbe dreiteilige Rolle wie das Satzfeld in Arcus –
    `pergament.png` als `border-image`, die beiden Walzen als `::before`/`::after`, die
    Randbreiten in `clamp()`. Grund ist derselbe wie beim Bingo und bei Scrīnium: Der
    Grund der Tafel ist eine Fotografie, auf der der Kontrast davon abhängt, wo ein
    Buchstabe hinfällt; auf dem Pergamentfeld `#f6e8cb` ist er gleichmäßig **11,3** mit
    `#3b2a18`.
    - **Die Antworten tragen einen EIGENEN Knopfnamen `.pergament-btn`**, eingetragen in
      `KNOEPFE_MIT_GRUND` in `pruefe-theme.js`. `.antwort-btn` umzufärben wäre genau das,
      was Regel 5 verbietet – der helle Antwortknopf gehört `theme.css`. Dieselbe Bauart
      wie Principias Antwortmünze und Arcus' Bronzetafel.
    - **Der Rand darf schmaler sein als der Schnitt** (42 px): Mit 22 px fraß die Franse
      das Schreibfeld, bei 13 px passt selbst *accūsātus/a/um est* einzeilig hinein.
  - **MEHR ZEIT FÜR FORMFRAGEN ALS FÜR BEDEUTUNGSFRAGEN** (gewünscht vom Fachlehrer).
    Bisher gab es EINE Denkzeit (1,8 s) für alle, der Unterschied kam nur aus der Wortzahl.
    Das trifft es nicht: **Eine Bedeutung ruft man ab, eine Form muss man bilden** –
    Deklination oder Konjugation bestimmen, die Endung suchen, drei ähnliche Antworten
    vergleichen. Ein kurzes Label wie „Ablativ Plural" verlangt mehr Arbeit als eine lange
    Bedeutungsangabe.
    `DENKZEIT` ist deshalb eine Tabelle: Bedeutung 1,8 · Stammform 2,4 · Nomen- und
    Verbform 2,8 s; `FENSTER_MAX` von 5,5 auf 6,5. Am Spiel gemessen kommen heraus:

    | Bedeutung | Nomenform | Stammform | Verbform |
    |---|---|---|---|
    | 4,1 s | 4,8 s | 5,1 s | 5,8 s |

    - **Der Preis ist gemessen, nicht geschätzt**: Das mittlere Fenster steigt von 3,97 auf
      4,95 s, die Fragen je Lauf fallen von 12,8 auf 11,9, die Laufzeit von 66 auf 62 s,
      die Strecken um rund 5 %. **Die Trennung hält an beiden Rändern.** Eine Frage weniger
      je Lauf für deutlich mehr Denkzeit – ein guter Tausch.
    - **Meine erste Modellprobe lag daneben** und hat die Wortzahlen um gut die Hälfte
      unterschätzt (Median 2 statt 6); sie hätte einen zu kleinen Zuschlag ergeben.
      Gemessen wurde deshalb mit der **Spielfunktion selbst** (`fensterFuer`), nicht mit
      einem Nachbau. Dieselbe Lehre wie beim Formenkatalog: Ein Nachbau misst den Nachbau.
  - **NACH EINEM TOR MUSS ANLAUF BLEIBEN** (aus dem Unterricht gemeldet: „nach Toren
    kommt manchmal zu schnell ein Hindernis oder ein weiteres Tor, da die
    Zeitverlangsamung noch nicht abgelaufen ist"). **Die Ursache war Geometrie, keine
    Zahl**, und sie betraf beides:
    - **Während des Fensters läuft Issa in Zeitlupe weiter**, und zwar erheblich: bei
      6 m/s und einer Verbform **9,7 m**, bei 10,4 m/s **16,9 m**. Der feste
      Schutzbereich (`TOR_SCHUTZ` ±5 m, vom Tor aus) reichte ab der Auslösung nur 8 m.
      Nötig wären je nach Tempo **9 bis 27 m** – eine feste Zahl kann das nie leisten.
      Jetzt rechnet `blindeStrecke(dauer)` beim Öffnen des Tores aus, wie weit sie kommt,
      **ohne ausweichen zu können** (Zeitlupenweg + Reaktionsstrecke + halbe
      Hindernisbreite), und räumt genau das frei. **Entfernt, nicht verschoben**: Ein
      verschobenes Hindernis landete womöglich auf dem nächsten.
    - **Das nächste Tor wurde beim AUSLÖSEN gesetzt, nicht beim Antworten.** Issa rückte
      während des Fensters darauf zu, und aus den gewollten 5 s Laufzeit wurden gemessen
      **immer 3,6** – bei jedem Tempo, weil beides linear mit v wächst. **Deshalb fällt es
      auch nicht als Tempo-Problem auf.** Jetzt 4,6 bis 4,7 s (die Lücke zu 5,0 ist die
      Auslösung 3 m vor dem Tor).
  - **DIE FRAGE KOMMT FRÜHER ALS DIE ANTWORTEN** (Idee des Fachlehrers). Zwei Sekunden
    Laufzeit vor dem Tor steht Aufgabe und Wort schon da, ohne Antworten und ohne Uhr;
    am Tor kommen die Antworten dazu, und ihr Erscheinen ist zugleich das Zeichen, dass
    das Fenster läuft. **Damit wird das Fenster zu reiner Denkzeit** – gelesen ist schon
    im Laufen.
    - **Es muss DIESELBE Frage sein.** Die Vorschau baut sie und reicht sie am Tor nur
      heraus; zöge das Tor eine neue, stünde dort etwas anderes als eben noch – schlimmer
      als gar keine Vorschau. `test-issacurrit.js` paart sie je Tor.
  - **DREI MAL HAT MEINE PROBE DAS FALSCHE GEMESSEN**, und alle drei Fehler sind
    derselbe: Sie misst nicht dort, wo der Fehler wirkt.
    1. Die erste Vorschau gegen das **letzte** Tor verglichen – „ANDERE Frage!", obwohl
       alles stimmte. Gepaart werden muss je Tor.
    2. Den Hindernisabstand **nach** dem Antworten gemessen. Der Schaden wirkt aber
       *während* des Fensters: Dort wird sie getroffen, weil ihre Finger auf den Antworten
       liegen. Gezählt werden jetzt die Treffer bei offenem Fenster.
    3. Die Laufzeit gegen eine Schwelle von 4,25 s geprüft. Der Steuermann antwortet immer
       richtig, läuft also auf Höchsttempo, und dort ergibt der Schaden 4,2 s – knapp
       darunter, also mal rot und mal grün. Jetzt wird **exakt statt statistisch** geprüft:
       Solange ein Tor offen ist, darf das nächste noch nicht stehen.
    - **Und der Takter antwortete SOFORT.** Damit war das Fenster nie wirklich offen, und
       beide Schäden schlüpften durch. Er wartet jetzt bis zu 65 % des Fensters, wie ein
       Mensch. **Ein Takter, der schneller ist als jeder Schüler, prüft die Hälfte des
       Spiels nicht.**
  - **DIE HUD-LEISTE BRAUCHT EINEN EIGENEN GRUND, und das hat `pruefe-theme.js` gefunden,
    nicht das Auge.** Sie stand als cremefarbene Schrift mit Schattenwurf direkt auf dem
    Band – seit die Gasse dort hellen Putz zeigt, Kontrast **1,15**. Jetzt ein dunkler
    Verlauf, der **über der Zeile deckend** ist (bis 62 %) und erst darunter ausläuft: Mit
    einem Verlauf über die ganze Höhe säße die Schrift auf 36 % Deckung und käme nur auf
    2,2; so sind es **8,58** über dem hellsten Putz und bis 11,97 über dunkleren Stellen.
    - **`pruefe-theme.js` läuft NICHT im Gesamtlauf mit** – sie heißt nicht `test-*.js`.
      Deshalb ist dieser Befund tagelang niemandem aufgefallen. Wer am Aussehen arbeitet,
      ruft sie eigens auf.
    - Dabei zweitens: Die Farbe der Restzeit wurde per `style.background` gesetzt. Eine so
      gefärbte Fläche kann die Prüfung keiner Schrift zuordnen und meldet sie als
      Kontrastproblem – hier zu Unrecht, denn auf dem Balken steht nichts. Sie steht jetzt
      als Klasse im CSS. **Der Marker `kontrast-ok:` muss IM Regelkörper stehen**, nicht im
      Kommentar darüber.
  - **Der Steuermann im Test musste die BREITE lernen.** Als der Stand von 1,73 auf 2,93
    Issa-Breiten wuchs, begann die Berührung schon bei 1,82 Abstand – er duckte erst bei
    1,5 und rannte jedes Mal hinein, der Lauf endete nach elf Sekunden an den Herzen. Und
    er muss geduckt **bleiben**, bis sie hinten heraus ist, sonst richtet er sich mitten
    unter dem Tuch wieder auf. **Ein Hindernis hat zwei Maße, und das zweite vergisst
    man.**
  - **Vorher** (die erste Fassung, Oktober-Stand): Die Häuser füllten 84 % der Bandhöhe,
    der Gehweg 11 % – damit standen die Marktstände schon vor den Ladenfronten, nur eben
    alles zehnmal zu klein.
    - **Issa ist ein weißer Hund auf weißen Hauswänden**, gemessen steht ihr Fell
      rgb(240,240,224) zur häufigsten Wandfarbe rgb(240,224,208) bei **1,12**.
    - **Hier stand zuerst ein Dunstschleier über der Kulisse, und seine Begründung war
      erfunden.** Im Kommentar stand, er hebe den Kontrast von 1,16 auf 2,30 – beides nie
      gemessen. Nachgerechnet hebt er ihn von **1,12 auf 1,13**, also praktisch gar nicht.
      Sichtbar gemacht haben sie zwei andere Dinge: ihre eigene dunkle Kontur
      (rgb(48,16,16)) und der Bodenschatten.
    - Jetzt sorgt ein **Dunkelverlauf am Wandfuß** für den Grund – kein Anstrich, sondern
      der Schatten, den eine Hauswand auf ihren eigenen Sockel wirft. Am **gerenderten
      Bild** gemessen, über den **ganzen Kachelzyklus** (37 Scrollstellungen) und je Höhe
      im schlimmsten Fall, hellstes Fell gegen den hellsten Punkt der Wand:
      **Bauch 5,57 · Körpermitte 4,38 · Rücken 3,47 · Kopf 3,12**. Überall über den 3,0
      für Nicht-Text; ohne den Verlauf wären es 1,07.
    - **DREI MESSFALLEN, alle drei hier zugeschlagen** – und sie sind der eigentliche
      Eintrag, denn jede hat mir eine *plausible, falsche* Zahl geliefert:
      1. Eine **leere Leinwand** gelesen. `masseSetzen()` setzt `leinwand.width` und
         löscht sie dabei; heraus kamen Kontraste von exakt 1,00.
      2. Die Probe lag auf einer **dunklen Ladentür**, und ich hielt den Wert für die
         Wand – gegen den hellen Putz ist es deutlich schlechter.
      3. Das Fell als **Maximum über einen Kasten** um Issa herum gelesen. Der Kasten
         trifft Stellen, an denen sie gar nicht ist, und dort stand die hellere Wand über
         ihr; als „Fell" kam rgb(199,189,173) heraus und damit ein Kontrast von 1,67, den
         es nicht gibt.
      **Gemeinsam ist allen dreien:** Eine einzelne Probe auf einem gezeichneten,
      **scrollenden** Hintergrund sagt nichts. Es braucht den schlimmsten Fall über den
      Zyklus, und die Vordergrundfarbe nimmt man aus dem **Sprite**, nicht aus dem
      zusammengesetzten Bild.
    - **KEINE PARALLAXE** (gewünscht: „wenn der Hintergrund in derselben Geschwindigkeit
      mitläuft"). Die Wand liegt in Issas Ebene, also bewegt sie sich genau wie sie. Hier
      stand ein eigener Zähler `kulisseX` mit 35 % – und damit schob sich die Wand gegen
      die Stände, die davor stehen sollen. Die Stelle kommt jetzt aus derselben Quelle wie
      alles andere, aus `strecke`: **Zwei Zähler für dieselbe Bewegung laufen
      auseinander.** Preis: Die Kachel wiederholt sich sichtbar schneller (alle 715 px bei
      1024 px Bandbreite). Das ist der Preis für die Tiefenwirkung und bewusst bezahlt.
    - **DER SCHATTEN AUF DER WAND ist das, was einen Gegenstand an eine Fläche bindet**
      (gewünscht: „wirklich wie an der Häuserwand selbst stehen"). Ein Bodenschatten
      allein sagt nur „steht irgendwo"; erst der Wandschatten sagt „steht davor". Gebaut
      als Silhouette des Bildes – einmal je Bild gezeichnet, dann mit
      `globalCompositeOperation = 'source-in'` eingefärbt, **gecacht**, weil es sonst
      60-mal je Sekunde eine neue Leinwand wäre. Ohne 2D-Kontext (jsdom) liefert sie
      `null`, und der Aufrufer lässt den Schatten weg.
      Issa bekommt ihn auch, aber **schwächer** (0,18 gegen 0,26): Sie ist weiter von der
      Wand weg, und ein zu harter Schatten machte aus dem Lauf ein Scherenschnitt-Theater.
    - Dazu ein **Bodenschatten** unter Issa und unter jedem Stand, der mit der Sprunghöhe
      schrumpft.
  - **DIE WIEDERHOLUNGSRUNDE HING NACH GENAU EINER FRAGE** (Dezember 2026, gefunden beim
    Bauen der Nacharbeit – vom Test, nicht vom Lesen). In der Schleife sind **beide**
    Tor-Stellen mit `!LudiReview.laeuft(wdh)` abgeriegelt, weil Issa während der
    Wiederholung gar nicht läuft; das erste Tor öffnete `wiederholungStarten()`, und danach
    öffnete **niemand** das nächste. Beenden konnte sich die Runde auch nicht:
    `wdhFertig()` fragte `LudiReview.offen(wdh)`, also `liste.length` – eine **KONSTANTE**
    während der Runde, die nie 0 wird.
    **Kein Tor, keine Strecke, kein Ende, kein Fehler, kein roter Banner.** Dieselbe Klasse
    wie der durchlässige Boden in IssaJump: Das Spiel lief einwandfrei weiter und war
    trotzdem nicht zu beenden. Das nächste Tor kommt jetzt aus `antworten()`, und
    `wdhFertig()` ist ersatzlos weg – `torOeffnen()` gibt selbst `false`, wenn
    `LudiReview.naechste()` nichts mehr liefert.
    **Warum zwölf Proben es nicht fanden:** `test-issacurrit.js` taktet den Lauf, aber die
    Wiederholungsrunde prüfte nur `test-wiederholung.js` – und der stellt genau EINE Frage,
    um zu sehen, ob der Vokabelkasten schweigt. Eine Runde, die bei der ersten Frage stehen
    bleibt, besteht diese Probe.
  - **Trophäe *Weitläuferin* 🏃**, sechs Stufen (120/180/240/300/350/400 → jetzt
    150/220/290/360/420/480). **Sechs, nicht sieben**: Der Lauf ist zeitlich begrenzt und
    vmax gedeckelt, weiter als rund 480 m kommt niemand. Steht in `FIXED_ACHIEVEMENTS`
    **und** `BEST_ACHIEVEMENTS` – ohne den zweiten Eintrag findet `recordBest` sie nie
    (die Scrīnium-Falle).
  - `test-issacurrit.js` prüft zwölf Dinge am Verhalten, `gegenprobe-issacurrit.js` baut
    **elf** Schäden ein und findet alle. Zwei davon sind die beiden echten Fehler oben.
    - **Der Test braucht einen STEUERMANN.** Ohne ihn endet der Lauf nach elf Sekunden an
      den Herzen, und jede Probe über einen ganzen Lauf misst nur den Anfang – dieselbe
      Lehre wie bei `test-issa-lauf.js`. Mit ihm: 46 Hindernisse, 0 Treffer, 90 s.
    - **Die Gegenprobe hat zwei echte Testlücken gefunden**, und die erste ist lehrreich:
      Ein Schaden, der den Trefferkasten ans Bild hängt, war **nicht zu finden** – es gibt
      im Spiel nur EINE Durchfahrtshöhe, eine laufende Issa trifft die Markise bei 0,87
      wie bei 1,00. Die Probe prüft deshalb jetzt die **Invariante selbst**
      (`kastenHoehe()` ist bildunabhängig) statt auf eine Wirkung zu hoffen, die heute
      nicht trägt. Die zweite: Der Tempoabzug war unsichtbar, weil die Probe hinter acht
      falschen Antworten stand und `v` dort schon auf `V_MIN` lag.
  - **Dabei gefunden: `test-wiederholung.js` führte seine Liste von Hand OHNE
    Vollständigkeitsprobe** – genau der Fehler, den `test-start.js` mit Memoria schon
    hatte. Er prüft jetzt, dass jede Seite, die eine Wiederholungsrunde hat, in der
    Liste steht (abgeleitet aus `LudiNacharbeit.starten(` – bis Dezember 2026 aus der
    Einbindung von `review.js`).
    Die Probe fand sofort eine zweite, vorbestehende Lücke: **Scrīnium** stand auch nie
    drin. Es hat bewusst gar keinen Vokabelkasten (es gewichtet das Phänomen, nicht das
    Lemma), die Regel dieses Tests ist dort also gegenstandslos, und `test-scrinium.js`
    prüft das Schweigen am Verhalten – deshalb steht es als **begründete Ausnahme** da,
    nicht als Eintrag.
- **Kastell.html** – Formen-Kastell: Substantiv- UND Verbformen, nutzt die komplette VerbEngine
  (Aktiv/Passiv, Imperativ, Infinitive, PPA, Konjunktiv, Gerundium/Gerundivum), gewichtet nach
  Häufigkeit. Bild-Assets in `assets/kastell/`.
  **Welche Formen es überhaupt gibt, steht seit Oktober 2026 in `formen.js`** – hier bleibt,
  was eine RUNDE daraus macht.
  **Die Distraktoren folgen einer Regel, nicht dem Zufall** (September 2026, nach Rückmeldung
  des Fachlehrers beim Passiv-Üben in L15):
  - Jede Form trägt ihre Merkmale mit (`merkmale`: art, modus, tempus, genus, person, numerus,
    kasus). Zwei Formen unterscheiden sich auf diesen **Achsen**.
  - Angeboten werden **zwei Minimalpaare auf verschiedenen Achsen** plus **einer zwei Achsen
    entfernt**. Die zwei Minimalpaare machen die Frage diagnostisch, der dritte hält sie für
    schwächere Schüler:innen spielbar – im Kastell kostet Falschliegen Mauer.
  - **Die jüngste Achse zuerst.** Wer bis L15 wählt, übt Passiv, also muss sich ein Distraktor
    genau in der Diathese unterscheiden. Die Einführungslektionen werden in
    `achsenEinfuehrung()` aus `verbEngine.js` ABGELEITET, nicht dort hingeschrieben – zwei
    Stellen mit denselben Zahlen driften auseinander.
  - **Gestalt angleichen**: Ab L15 ist Perfekt Passiv zweiteilig (*amātus est*), Präsens Passiv
    einteilig (*amātur*). Ein zweiteiliger Distraktor neben einer einteiligen Zielform ist auf
    einen Blick zu streichen.
  - Vorher wurden die drei falschen Antworten rein zufällig aus dem Paradigma gezogen. Anteil
    echter Minimalpaare gemessen: **vorher** L5 36 % / L15 14 % / L31 7 %, **nachher** überall
    um 65 %. Weite Distraktoren gibt es nur noch, wo das Paradigma keinen näheren hergibt
    (z. B. der Infinitiv bei L5 – dort ist „*amāre* oder *amat*?" gerade die Lernfrage).
    `test-kastell.js` prüft genau das: kein Distraktor weiter weg **als nötig**.

  **Eine Frage, die sich nicht sauber stellen lässt, wird nicht gestellt** (Oktober 2026, nach
  gehäuften Fehlermeldungen aus dem Unterricht). Bei vier Knöpfen und den Labels, die eine
  Lektionsauswahl kennt, muss ein Wort **vier unterscheidbare Formen** haben. Bis L5 kennt die
  Nomenseite nur Nominativ und Akkusativ, also genau vier Labels – und dann scheitern:
  - **Neutra**: *officium* hat Nom. Sg. = Akk. Sg. und Nom. Pl. = Akk. Pl.
  - **konsonantische Deklination**: *pater, māter, frāter, soror, clāmor* haben Nom. Pl. = Akk. Pl.

  Gemessen traf das **10 von 23 Nomen bei „nur L2", 13 von 30 bei L3, 19 von 44 bei L5** –
  rund 40 % des Wortschatzes. Dort griff ein „Sicherheitsnetz", das an einen schon gewählten
  Text ein **unsichtbares Zeichen** hängte und ihn ein zweites Mal anbot: zwei Knöpfe mit
  derselben Beschriftung, in **63 von 120 Runden**. Und der Zweig, der nie gefeuert hat, war
  noch schlimmer – fand sich GAR kein Distraktor, verdoppelte er die **richtige** Antwort; wer
  den Doppelgänger angeklickt hätte, wäre für eine richtige Antwort als falsch gewertet worden.

  Jetzt wird nichts mehr aufgefüllt: `brauchbareDistraktoren()` zählt, wie viele Labels
  überhaupt taugen (gleiche FORM scheidet aus – *officia* ist Nom. UND Akk. Pl.), das Ziel wird
  nur unter Formen mit mindestens drei gewählt, und `buildRoundFromSlots()` gibt sonst `null`.
  `startDefense()` siebt den Topf **vor** dem Start, `showWave()` zieht notfalls ein anderes
  Wort. `test-antworten.js` spielt dafür jede Lektionsauswahl durch – einzeln und als Bereich.

  **„GLEICHE FORM" HEISST SEIT NOVEMBER 2026 „GLEICHES SCHRIFTBILD."** Der Stein zeigt die
  Form ohne Längen, und `gleicheSchreibung()` entscheidet über die Distraktoren (siehe
  `formen.js`). Damit steht „Nominativ Singular" nie als FALSCHE Antwort neben einem
  *statua*, dessen Ziel der Ablativ ist – gemessen über **2124 Runden bis L20: null
  Verstöße**. Gekostet hat es nichts: Die Ablehnungsquote ist unverändert (33 % bis L2 –
  dort fehlen schlicht vier unterscheidbare Labels –, 0 % ab L7).
  - **Die Rückmeldung nennt die andere Lesart**, sonst bliebe unerklärt, warum *statua*
    hier der Ablativ sein soll: „Das ist korrekt der Ablativ Singular. Dieselbe Schreibung
    ist auch der Nominativ Singular — im Text siehst du den Unterschied nicht, weil die
    Längen dort nicht stehen."
  - **ECHTE HOMONYME BLEIBEN DABEI DRAUSSEN**, und daran hängt die Verhältnismäßigkeit:
    *fīliae* ist Genitiv, Dativ UND Nominativ Plural – aber nicht wegen einer Länge, die
    Formen sind Zeichen für Zeichen gleich. Gemessen trägt eine Zielform ab L9 in **60 %**
    der Fälle irgendeine Mit-Lesart, aber nur in **6 %** ist die Länge schuld. Stünde der
    Satz bei allen, erklärte er in 54 % der Runden etwas Falsches.
  - **WAS DAMIT NICHT GEBAUT IST, obwohl es so entschieden war:** Der Fachlehrer hatte
    „beide Bezeichnungen als richtig werten" gewählt – also BEIDE Lesarten als Knöpfe,
    beide zählen. Beim Messen danach kam heraus, dass meine Frage von einer falschen Zahl
    ausging: Ich hatte 6 % genannt, aber die Regel lässt sich nicht auf die Längenpaare
    beschränken, ohne willkürlich zu werden – und generisch angewandt hätten ab L9 in
    **62 % der Runden zwei oder drei von vier Knöpfen** gestimmt. Das wäre ein anderes
    Spiel. Gebaut ist deshalb die engere Fassung (Mit-Lesart nie als falsche Antwort, dafür
    in der Erklärung benannt); sie nimmt die Ungerechtigkeit vollständig weg, ohne das
    Spielprinzip „genau eine richtige Antwort" anzutasten. **Das steht hier als offene
    Entscheidung, nicht als erledigt.**

  **Modus 3: Nur Passivformen** (Oktober 2026, für eine 8. Klasse, die das Passiv neu hat).
  Gefragt wird ausschließlich eine Passivform; alles andere bleibt wie in Modus 2.
  - **Eingeschränkt ist nur das ZIEL, nicht die Distraktoren.** `buildRoundFromSlots()` nimmt
    dafür einen Filter entgegen und sucht das Ziel nur unter den passenden Formen – die
    falschen Antworten kommen weiter aus dem ganzen Paradigma. Genau so muss es sein: Die
    wichtigste falsche Antwort ist die **Aktivform derselben Person** (*capiēmur* gegen
    *capiēmus*). Gemessen steht sie in **100 % der Runden** dabei, und daneben rund die
    Hälfte Passivformen für die Unterscheidung innerhalb des Passivs. Wer auch die
    Distraktoren einschränkte, nähme dem Modus seinen Sinn – `test-kastell.js` prüft beides.
  - **Der Topf braucht ein Akkusativobjekt.** Die Engine bildet zu fast jedem Verb
    Passivformen – sie konjugiert, sie denkt nicht –, aber *venīmur* heißt nichts. Gemessen:
    **39 von 142 Verben** im Passiv-Topf bei L15 sind intransitiv oder stehen mit dem Dativ
    (*venīre, currere, clāmāre, respondēre, placēre* …), also mehr als jede vierte Frage.
    `kannPersoenlichesPassiv()` liest dafür `valenz`; übrig bleiben 103 Verben.
    Das unpersönliche Passiv (*curritur*) bleibt damit draußen – Absicht: Pontes führt in L15
    das persönliche ein, und eine Form ohne Person passt nicht in ein Spiel, das nach Person
    und Numerus fragt.
  - **Deponentien bleiben draußen** (ab L31): Ihre Formen *sind* passiv, ihre Bedeutung ist
    aktiv. In einem Modus, der gerade das Passiv einübt, ist das die eine Form, die das
    Falsche beibringt. Im gemischten Verbmodus kommen sie weiterhin vor.
  - **Die Lektionssperre steht VOR dem Topfbau.** Sie stand zuerst dahinter, und dann war
    `targetPool` schon gefüllt, obwohl die Runde nie startete – gefunden vom Test, der das
    Verhalten prüft statt des Quelltexts. Die Zahl kommt aus `VerbEngine.TEMPUS_LESSON_PASSIV`.
  - **Modus 2 bot dieselben unmöglichen Passivformen an – erledigt** (Oktober 2026).
    „Nur eben seltener" war zu freundlich formuliert; gemessen war im gemischten Verbmodus
    **jede zehnte ZIELFORM eine, die es nicht gibt** (8–11 % je Lektionsspanne), und **jede
    fünfte Runde** zeigte mindestens eine unter den vier Antworten (15–21 %). Die Prüfung
    sitzt jetzt im **Katalog** statt im Topf (siehe `formen.js`), gilt damit für jeden
    Modus und für jedes künftige Formenspiel. Nachher: 0 %.
    **Der Preis, und er ist der harmlosere:** Ein paar echte Formen fallen mit weg, wo
    `valenz` für den SATZBAU gesetzt ist und nicht für die Formenlehre – *abstinēre*,
    *respicere*, *effugere* stehen als `intrans` da. Von 58 Verben ohne Akkusativ bis L20
    sind das drei bis vier; die übrigen (*esse, venīre, currere, sedēre, iacēre, dormīre*)
    haben wirklich kein persönliches Passiv. Und *dēbēre* heißt hier „müssen" (mit
    Infinitiv), nicht „schulden" – `intrans` ist dort richtig.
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
- **Villa.html** (Aedificium Rōmānum) – KNG-Kongruenz. Drei Adjektiv-Modi (regulär -us/-a/-um,
  i-Deklination, gemischt). Sechs Bild-Stufen für den Baufortschritt in `assets/villa/`.
- **ViaRomana.html** – **zwei Modi.**
  1. *Satzglieder bestimmen*: Subjekt, Prädikat, Akk-/Dativobjekt, Genitiv-Attribut,
     Ablativ-Handlungsträger, adverbiale Bestimmung. Volle Tempus-/Genus-Vielfalt.
     Die Knöpfe sind **gestaffelt** – L3 vier, ab L6 das Genitiv-Attribut, ab L9 das
     Dativ-Objekt, ab L15 der Handlungsträger. Vorher standen immer alle sieben da, und
     eine 7. Klasse las dort vier Begriffe, die sie nie brauchte.
  2. *Nur Ablativ: Welche Funktion?* (September 2026, gewünscht für eine 7. Klasse, die den
     Ablativ neu hatte). Gefragt wird mit dem **Fragewort** – Wann? Wo? Wohin? Woher? Womit?
     Mit wem? –, der Fachbegriff steht in der Erklärung. Ab L7 (`ADVERBIAL_LESSON`); davor
     gäbe es nur die Richtungsangabe, also nichts zu unterscheiden.
     Zwei Dinge tragen diesen Modus:
     - **Gefragt ist NUR ein Ablativ – und unter der Lösung steht, woran man ihn erkennt.**
       Hier stand zuerst das Gegenteil: Die Richtungsangabe im Akkusativ (`in`/`ad` + Akk.,
       Pontes L3) war absichtlich mit dabei, wegen des Kontrasts *in urbem* (wohin?) gegen
       *in urbe* (wo?). **Im Unterricht ist genau das durchgefallen** (Oktober 2026): Ein
       Modus mit dem Titel „Nur Ablativ: Welche Funktion?" fragte nach der Funktion eines
       Wortes, das gar kein Ablativ ist – gemessen in **40 von 240 Runden**, also jeder
       sechsten. Wer den Kasus gerade erst lernt, kann daraus nur schließen, die
       Richtungsangabe sei auch einer.
       `verfuegbareAdvKeys()` filtert deshalb auf `kasus === 'abl'`; der Knopf „Wohin?" ist
       aus der Reihe raus. **Im Satzglied-Modus bleibt die Richtungsangabe** – dort ist sie
       schlicht eine adverbiale Bestimmung, und die Frage nach dem Kasus stellt sich nicht.
       Der Kontrast ist nicht verloren, er steht jetzt **im Hinweis unter der Lösung**:
       Jeder Eintrag in `SentenceEngine.ADVERBIALE` trägt ein Feld `hinweis`, das sagt, WORAN
       man die Funktion erkennt – und das ist fast immer die Präposition oder ihr Fehlen
       (`in` + Abl. gegen `in` + Akk.; `ex`/`ab`/`dē` immer Ablativ; `cum` immer Ablativ;
       bloßer Ablativ bei einem Zeitwort = wann, bei einer Sache = womit). Der Fachbegriff
       allein beantwortet die Frage nicht, die eine 7. Klasse wirklich hat: „Woran hätte ich
       das sehen sollen?"
       `test-gating.js` prüft beides mit Gegenproben: dass über 240 Runden kein Nicht-Ablativ
       gefragt wird, dass die Engine die Richtungsangabe trotzdem noch bauen kann (sonst wäre
       der Test auch grün, wenn sie ganz verschwunden wäre), und dass der Hinweis wirklich in
       der Erklärung ankommt, die das Spiel zeigt.
     - **Eine EINZELNE Lektion ist der Sonderfall.** Der Modus stürzte ab, sobald
       jemand nur „Lektion 15" anklickte, statt einen Bereich zu wählen: Die
       Funktionswörter (hōra, silva, gladius …) verteilen sich über den ganzen
       Lehrgang, der Topf einer einzelnen Lektion enthält oft keines davon,
       `buildAblativRound()` gab `null` zurück und `nextQuestion()` las darauf
       `.words`. Gemessen: **28 von 29 Einzellektionen** stürzten ab. Jetzt rückt
       die Funktion reihum zur nächsten Funktion weiter, und `startGame()` probt
       vorher einmal und lehnt die Auswahl mit einem Hinweis ab, statt mitten im
       Spiel stehenzubleiben (dasselbe Muster wie `startDefense()` im Kastell).
       **Warum der Test das nicht sah:** Er hat immer `v.lesson <= L` gefiltert,
       also einen Bereich. Wer Spiele prüft, muss die Einzelauswahl mitprüfen –
       im Unterricht ist sie der Normalfall, nicht die Ausnahme.

     - **Reihum statt Zufall.** Der Modus gibt der Engine über `advKey` vor, WELCHE Funktion
       sie bauen soll. Würfelte man den Satz einfach aus, käme die Richtungsangabe gemessen
       in 2,5 % der Runden vor statt in 17 % – sie braucht ein Bewegungsverb und muss sich
       gegen fünf andere Funktionen durchsetzen.
- **Pendel.html** – klassische Pendelmethode (Subjekt → Prädikat → Objekt schrittweise), generiert
  aus echtem Wortschatz, mit Erklärung statt Übersetzungsauswahl am Ende.
- **Arcus.html** – satzwertige Konstruktionen, **vier Modi** (Oktober 2026). Bildmetapher ist
  der römische Bogen: **zwei Pfeiler und ein Schlussstein**, und das trägt alle vier.
  - *AcI* (ab L8): Subjektsakkusativ, Infinitiv, ab L10 das Zeitverhältnis.
  - *Participium coniunctum* (ab L18) und *Ablativus absolutus* (ab L22): **Partizip, dann
    sein Bezugswort** (Entscheidung des Fachlehrers), ab L20 das Zeitverhältnis.
  - *Gemischt* (ab L22): **erst einordnen, dann belegen** – PC oder Abl. abs.?, danach
    dieselben zwei Pfeiler. So wird die Entscheidung bewusst getroffen und gleich belegt;
    bei einem Fehlgriff sieht man am Bezugswort, woran man es hätte merken können. Es geht
    auch nach einem Fehlgriff weiter zu den Pfeilern – genau dafür sind sie da.
  - **Der Umbau steckt in einer Zeile:** `handleWordClick` verglich `token.role ===
    currentStep`, der Schritt WAR also die Rolle. Das Bezugswort hat aber keine eigene
    Rolle – es ist das, worauf `head` zeigt. Deshalb entscheidet jetzt `istTreffer(idx)`,
    und `markiereTreffer` leuchtet genau das eine Wort an statt aller seiner Rolle (im
    Hauptsatz kann ein zweites Subjekt stehen).
  - **Alles Modusabhängige steht in `MODI`**: Titel, Schrittfolge, Bogenbeschriftung, die
    Baufunktion und die nötige Lektion. Die Lektionszahlen kommen aus den Engines
    (`SentenceEngine.ACI_LESSON`, `PC_LESSON`, `ABL_ABS_LESSON`), nicht aus dieser Datei.
  - **`startGame()` lehnt vorher ab**, mit Lektionsnummer in der Meldung, und probt
    zusätzlich einmal, ob sich überhaupt ein Satz bauen lässt – dasselbe Muster wie
    `startDefense()` im Kastell und `startGame()` in ViaRomana.
  - **Das Zeitverhältnis ist beim Partizip erst ab L20 eine Frage**: Bis L19 gibt es nur das
    PPP, und das ist immer vorzeitig – danach zu fragen hieße, eine Frage mit nur einer
    Antwort zu stellen. Die Zahl kommt aus `VerbEngine.isPPAKnown`.
  - Gemessene Kontraste der Markierungen: Partizip **8,34**, Bezugswort **6,87** (weiß auf
    denselben zwei Farben wie beim AcI – es sind dieselben zwei Pfeiler). **Im Kommentar
    standen zuerst geschätzte Zahlen; eine falsche Zahl im Kommentar ist schlimmer als
    keine.**
  - **Im Browser gesehen, nicht gerechnet:** Die Modusknöpfe tragen eine zweite Zeile im
    `<small>`. Ohne eigene Regel läuft die INLINE mit, und weil `.start-btn`
    `text-transform: uppercase` trägt, stand dort „ACISUBJEKTSAKKUSATIV UND INFINITIV".
    Geändert wurden nur Schriftbild und Umbruch – Farbe und Rand bleiben dem Theme.
  - `test-arcus.js` spielt alle vier Modi durch; `gegenprobe-arcus.js` baut fünf Defekte ein
    und findet alle.
- **Pronomina.html** – vier Modi: Possessiv (handkuratierte Sätze), Personal, Demonstrativ
  (hic/ille/is, KNG-Kongruenz-generiert), Relativ (quī/quae/quod – Kasus kommt von der Funktion
  im Nebensatz, NICHT vom Bezugswort!).
- **Quiz.html** – statisches Kultur-Quiz (`quizData.js`), nicht wortschatz-basiert.
- **Achievements.html** – Trophäensammlung-Übersichtsseite.
- **index.html** – Hauptmenü.
- **Silentium.html** – **kein Spiel, sondern ein Werkzeug für die Lehrkraft** (September 2026,
  nach einer Idee des Fachlehrers). Es läuft auf EINEM Gerät, das im Raum steht oder mit der
  Lehrkraft mitwandert: Solange es still bleibt, kommt Besuch auf das Landgut der Cornelier;
  wird es zu laut, geht ein Gast und die Stille-Strähne fällt auf null.
  Daraus folgt dreierlei, und das ist bewusst so:
  - **Kein Eintrag in den Vokabelkasten, keine Achievement-Zähler.** Stillsein ist keine
    Lernleistung, und die Zähler messen Lernleistung. `test-silentium.js` prüft, dass im
    Quelltext weder `recordVocabAttempt` noch `recordCategoryAttempt` vorkommt.
  - Die Sammlung liegt unter `ludi_silentium_gesehen` und gehört dem **Gerät**, also der
    Klasse davor – wie Bombas Bestleistung. Daneben steht unter `ludi_silentium_rekord` die
    **längste Stille, die dieses Gerät je gesehen hat**. Eigener Schlüssel, damit sie überlebt,
    wenn das Buch einmal geleert wird. Sie steht auf dem Start- und dem Schlussbild, **nicht in
    der laufenden Leiste**: Ein Ziel vor Augen motiviert, ein Ziel im Blickfeld während der
    Arbeit lädt zum Mitzählen ein. (Genau an dieser Regel sind Pegel und Stille-Uhr
    vorbeigelaufen – siehe „Das Werkzeug muss langweilig sein" weiter unten.) Geschlagen wird sie nur von einer längeren Strähne, nicht
    von einer längeren Stunde; `test-silentium.js` prüft das am Verhalten (400 setzen, 200
    darf nicht überschreiben, 500 muss heben) samt Gegenprobe, dass nur der wirklich
    geschlagene Rekord gefeiert wird.
  - **ZEIT UND GAST SIND GETRENNT** (Oktober 2026, gewünscht vom Fachlehrer). Die **Leiter**
    `ANKUNFT_LEITER` sagt, WANN jemand kommt (20 / 60 / 110 … 580 s, gestreut um ein
    Viertel); WER kommt, wird **gewichtet aus dem Topf gezogen** (`gewichtetZiehen`), einmal
    je Durchgang. Die elf sicheren Gäste tragen dafür ein `gewicht` statt einer `ankunft`.
    - **Warum:** Vorher trug jeder Gast seine eigene Minute, und die Streuung verschob nur
      Nachbarn gegeneinander. Gemessen über 500 Durchgänge war das viel zu wenig: **Platz 1
      zu 100 % der Sperling, Platz 2 zu 100 % die Katze, Platz 3 zu 98 % die Hühner** – für
      die ersten DREI gab es ganze **zwei** verschiedene Reihenfolgen, die häufigste in 98 %
      der Durchgänge. Und weil eine Klasse in fünf Minuten ununterbrochener Stille im Schnitt
      **5,9 Gäste** sieht, ist genau dieser festliegende Anfang der Teil, den sie überhaupt
      erlebt. Nachher: 11 Tiere auf Platz 1 (häufigster 16 %), **382 verschiedene Anfänge**.
    - **Der alte Test war grün und nichtssagend.** Er sagte „in 85–91 % der Durchgänge
      tauschen benachbarte Gäste die Reihenfolge" – wahr, und trotzdem wertlos: Getauscht
      wurde weit hinten, wo im Unterricht kaum jemand hinkommt. Eine Kennzahl, die über
      *irgendein* Paar mittelt, verdeckt genau das, worauf es ankommt.
    - **Die Streuung bleibt trotzdem.** Feste Sekunden machen aus der Stunde eine Stoppuhr.
      Man weiß jetzt zwar nicht mehr, WER kommt – aber ohne Streuung wüsste man, DASS
      jemand kommt, und zählte wieder mit.
    - **Gewichtet, nicht gleichverteilt** (Entscheidung des Fachlehrers). Summe 64:
      *passer* 10, *fēlēs* 9, *gallīnae*/Issa 8, *columba* 7, *lacerta* 6, *asinus* 5,
      *Cornēliī*/*pāvō*/*ānserēs* 3, *aquila* 2. Die Gewichte laufen gegenläufig zur früheren
      Leiter, damit die **Steigerung erhalten bleibt – nur statistisch statt fest**: Der
      Adler kommt in 3,1 % der Durchgänge zuerst, und das ist dann eine Überraschung und
      nicht die Regel. Weil von elf Plätzen im Unterricht selten mehr als sechs erreicht
      werden, entscheidet der Zug wirklich, WELCHE Tiere kommen.
      Dass die Ziehung stimmt, ist eigens nachgemessen (`probe-gewichte.js`, 20 000
      Durchgänge, größte Abweichung 1,6 σ). Im Test selbst ist die Schwelle bewusst
      großzügig (Faktor 2 statt 5), denn 600 Durchgänge sind für den leichtesten Gast
      verrauscht – dort geht es nur darum, dass die Gewichtung nicht EINGEEBNET wurde.
    - **Wer bei einer Störung geht, stellt sich wieder an** (`stelltSichWiederAn`), an einer
      zufälligen Stelle der Warteschlange. Ohne das könnte sich die Wiese nur noch leeren,
      und eine Klasse, die früh laut war und sich dann fängt, hätte nichts davon – genau
      diese Besserung soll das Werkzeug aber belohnen. **Die Seltenen kommen nicht zurück:**
      Für sie wurde schon gewürfelt, und daran hängen ihre Prozentzahlen.
      `naechsterPlatz` zählt dabei **nur vorwärts**: Je weiter die Stunde war, desto länger
      dauert es bis zum nächsten Gast. Das ist gewollt – wer mehr hat, riskiert mehr.
    - Die seltenen Gäste behalten ihre Minute auf die Sekunde: „Merkur schaut nach zehn
      Minuten vorbei" steht so auf dem Startbildschirm, und unberechenbar genug sind sie
      durch den Würfel.
    - **Die beiden Anzeigen mussten mit.** Ein sicherer Gast hat keine eigene Minute mehr,
      also sagt das Buch statt „ab etwa 5 Min" jetzt **„kommt oft / manchmal / selten"**
      (drei Bänder aus dem Gewicht – „Gewicht 7 von 64" sagt einer Klasse nichts). Und der
      Hinweis auf dem Startbild zählt **Plätze statt Gäste**: „Bei 10 Minuten können bis zu
      11 von 14 Gästen kommen." Gerechnet wird weiter mit dem **Rand**, nicht dem
      Mittelwert, sonst stimmt die Zusage in genau den Durchgängen nicht, in denen der
      Würfel einen Platz nach hinten schiebt.
    - **UND DER ERKLÄRTEXT.** Auf dem Startbildschirm stand weiterhin „erst Sperlinge und
      Hühner, später Seltenes" und „flieht alles auf einmal" – zwei Regeln, die es nicht
      mehr gibt. **Gefunden hat das kein Test, sondern der Blick auf den Schirm: Kein Test
      liest Prosa.** Wer die Regeln ändert, ändert deshalb immer DREI Stellen – den Code,
      den Erklärtext und das Buch.
    **Gewürfelt wird EINMAL je Durchgang, beim Start** (`ankuenfteWuerfeln()`), Leiter wie
    Reihenfolge. Im Takt weitergewürfelt wäre die Schwelle keine Schwelle mehr, sondern ein
    Zittern um sie herum – derselbe Fehler wie beim Würfel der Seltenen.
    **`pruefeAnkunft()` setzt voraus, dass `ankuenfteWuerfeln()` lief** – sonst ist die
    Warteschlange leer und es kommt schlicht niemand. Im Spiel sorgt `starten()` dafür; eine
    Testprobe, die es vergaß, stürzte ab, statt still nichts zu tun.
  - Es steht **nicht als Karte zwischen den Spielen**, sondern als kleine Pille oben rechts
    im Hauptmenü (`#silentium-btn` in `theme.css`, das Gegenstück zum Haus-Knopf oben links).
  - **SIEBEN SELTENE STATT DREI, UND ALLE DEUTLICH FRÜHER** (Oktober 2026).
    - **Die Familie Cornelia ist herausgefallen** (Entscheidung des Fachlehrers: sie
      begleitet das Lehrbuch nicht mehr lange). Dafür kamen **Cerēs, Faunus, Diāna und
      Pēgasus** dazu – alle vier als SELTENE mit eigener Minute und Wahrscheinlichkeit, nicht
      auf der Leiter. Die Leiter steht dadurch auf **zehn** Plätzen statt elf; weggefallen
      ist der letzte (580 s), damit die Tiere früher vollzählig sind und die späten Minuten
      den Göttern gehören.
    - **DER FAHRPLAN LIEGT JETZT ZWISCHEN 3:30 UND 9:00**, vorher zwischen 8 und 18 Minuten.
      Gemeldet hat das der Fachlehrer: *Eine Stillarbeitsphase geht selten auf zwanzig
      Minuten zu.* Die Seltenen hängen aber an der **ununterbrochenen** Strähne – unter sechs
      Minuten am Stück passierte also gar nichts Seltenes, und Jupiter auf 15 Minuten war
      praktisch unerreichbar. **Das Problem war nicht neu:** Jupiter stand von Anfang an
      dort, und der Satz „Merkur schaut nach zehn Minuten vorbei" las sich wie ein
      Versprechen, das man nicht anfasst. Es war aber nur eine Zahl.
      Jetzt: Cerēs 3:30/45 %, lupa 4:30/50 %, Faunus 5:15/40 %, Merkur 6:00/33 %,
      Diāna 7:00/28 %, Iuppiter 8:00/20 %, Pēgasus 9:00/12 %. Die zehn Tiere sind nach 8:40
      vollzählig, die Götter liegen also dazwischen: **Wer EINE Strähne von neun Minuten
      schafft, hat alle sieben Würfe gehabt.** Besonders bleibt Jupiter trotzdem – nicht
      durch die Minute, sondern durch seine 20 %. Erwartungswert je stiller Phase: 2,3 von
      sieben.
    - **`PLATZ_VORSCHLAEGE` musste von 14 auf 60.** Die vier Neuen sind Götter: Sie kommen
      zuletzt und sind die größten, und bis dahin haben die kleinen Tiere die Wiese belegt.
      Gemessen in der echten Ankunftsreihenfolge: mit 14 überschneidet sich in 2,3 % der
      Wiesen ein Paar, mit 60 in keiner. Gekostet hat das **2,4 ms je Stunde** – nicht je
      Bild: `platzSuchen()` läuft einmal je Ankunft.
    - **Der Test meldete dafür 65 %, und das war falsch.** Seine Probe setzte ALLE Gäste auf
      einmal und in LISTENREIHENFOLGE – also die großen Götter ganz zuletzt, der schlimmste
      denkbare Fall statt des wirklichen. Dazu waren es 17 Gäste, was hieße, dass jeder der
      sieben Würfe gelingt (0,02 %); gemessen stehen in 99 % der Durchgänge höchstens 15 da,
      meist 12 bis 13. Die Probe lässt die Wiese jetzt wachsen wie im Spiel.
      **Ein Test, dessen Aufbau nicht zum Spiel passt, meldet einen Fehler, den es so nicht
      gibt – und verdeckt damit, ob es einen echten gibt.**
    - **Wer geht, kommt zurück – außer den Seltenen.** `stelltSichWiederAn()` stellt einen
      sicheren Gast an zufälliger Stelle wieder in die Warteschlange; ein Seltener bleibt
      fort, denn für ihn wurde schon gewürfelt. `test-silentium.js` prüft **beide Hälften
      gezielt** – auf gut Glück zu stören traf mal den einen, mal den anderen und färbte den
      Test zufällig rot.
    - **Die Toleranz der Häufigkeitsprobe ist jetzt statistisch** (vier Standardabweichungen)
      statt fester acht Prozentpunkte. Mit sieben Seltenen fiel die feste Grenze rein
      zufällig rund einmal in 150 Läufen – und ein Test, der grundlos rot wird, erzieht dazu,
      Rot zu ignorieren. Dass die Würfel stimmen, ist eigens nachgemessen
      (`probe-seltene.js`, 4000 Durchgänge: größte Abweichung 1,8 σ, und jeder Seltene
      bekommt in jedem Durchgang genau einen Wurf).
  - **DIE REGEL, AN DER ALLES HÄNGT:** Ein seltener Gast wird **genau einmal** ausgewürfelt,
    nämlich wenn die Strähne seine Sekunde erreicht. Würfelte man im Takt weiter, wäre Merkur
    bei 33 % nach zehn weiteren Minuten praktisch sicher da – und die 33 % wären gelogen.
    Über 400 Durchgänge nachgemessen: lupa 48 % (Soll 50), Mercurius 33 % (Soll 33),
    Iuppiter 18 % (Soll 20).
  - **Zum Mikrofon:** Gemessen wird nur der Pegel (`AnalyserNode`, Effektivwert → dB). Es wird
    nichts aufgenommen, nichts gespeichert, nichts gesendet – es gibt keinen Server. Das steht
    sichtbar auf dem Startbildschirm, und der Test prüft, dass keine Aufnahme-Schnittstelle im
    Quelltext auftaucht. **Die Eichung nimmt den Median** über zehn Sekunden, nicht den
    Mittelwert: Ein einzelner rückender Stuhl während der Eichung würde den Mittelwert nach
    oben ziehen und die Schwelle für den ganzen Lauf verderben.
    Der Lautlos-Schalter stört hier nicht – er betrifft nur die Ausgabe. Deshalb ist das
    Schlussbild auch **sichtbar** und nicht hörbar (siehe Bomba).
  - **DAS WERKZEUG MUSS WÄHREND DER ARBEIT LANGWEILIG SEIN** (Oktober 2026, nach dem
    zweiten Klassentest). Gemeldet wurde nicht, dass etwas nicht funktioniert, sondern:
    „Die Klasse nimmt das Spiel nicht ernst und ist zu abgelenkt davon." Nachgefragt kamen
    zwei Ursachen heraus – **sie spielten mit dem Pegel**, und **Lautwerden lohnte sich**.
    Beide saßen im Code, und beide waren einmal gut gemeint:
    - **Der Pegelbalken ist aus der laufenden Leiste verschwunden** und steht jetzt auf dem
      Pausen- und dem Eichschirm – dort, wo auch der Regler sitzt. Im Quelltext stand als
      Begründung: „Er zeigt, WARUM etwas passiert ist. Ohne ihn rät die Klasse, was zu laut
      war." Das Argument ist nicht falsch, es war nur das kleinere. Ein Balken, der **alle
      0,08 Sekunden auf jedes Geräusch ausschlägt**, ist kein Hinweis, sondern ein
      Instrument – und wer eines vor sich hat, probiert es aus. Das „Warum" steht jetzt im
      Moment der Störung in der Meldung statt dauernd auf dem Schirm.
    - **Kein rotes Aufblitzen mehr.** Es war das dramatischste Ereignis des Spiels und damit
      ein Erfolgserlebnis für den, der es ausgelöst hat. Ein Werkzeug, das die Störung
      feiert, arbeitet gegen sich selbst.
    - **Es flieht nicht mehr alles, sondern EIN zufälliger Gast** (Entscheidung des
      Fachlehrers; zufällig statt „der zuletzt gekommene" war sein Zusatz, und er ist der
      bessere: So kann es auch Merkur oder die Wölfin erwischen, und niemand weiß vorher,
      wen). Das alte Alles-oder-nichts hatte neben dem Auftritt einen zweiten Fehler: den
      Zustand **„nichts mehr zu verlieren"** – auf einer leeren Wiese kostet Lärm nichts.
      **Teuer bleibt es trotzdem**, denn neue Gäste hängen an der Strähne
      (`pruefeAnkunft` vergleicht gegen `stilleSeit`): Nach einer Störung kommt erst einmal
      minutenlang niemand nach, die Wiese leert sich bei anhaltendem Lärm also weiter von
      selbst – nur eben still.
      Einen **seltenen** Gast trifft es endgültig: Er wurde bereits ausgewürfelt, und an
      dieser Regel wird nicht gerüttelt (siehe unten).
    - **Die Stille-Uhr zeigt volle Minuten, keine Sekunden.** Dieselbe Regel wie beim
      Klassenrekord, die direkt darüber schon stand: Was sich im Takt bewegt, lädt zum
      Mitzählen ein. Die Feinarbeit machen ohnehin die Gäste.
    - **Was bewusst BLIEB:** die Meldung („Zu laut — der Esel ist fort.") und das kurze rote
      Einfärben der Uhr. Die Lehrkraft muss sehen, dass und warum etwas passiert ist; nur
      gefeiert werden darf es nicht. (Die zwei Gäste mit Mehrzahl – *gallīnae*, *ānserēs* –
      tragen dafür ein `mehrzahl: true`, sonst stünde dort „die Hühner ist fort".)
    `test-silentium.js` prüft alles davon am Verhalten, mit Gegenprobe: Der alte Stand
      (alles flieht) muss durchfallen, über 300 Störungen muss jeder der acht Plätze
      drankommen, und `mmss()` muss weiterhin 3:07 liefern – die Restzeit braucht die
      Sekunden ja.
  - **In der Pause wird weiter GEMESSEN, nur ohne Folgen.** Vorher übersprang die Pause den
    ganzen Messblock. Solange der Balken in der Leiste hing, fiel das niemandem auf – jetzt
    sitzt er neben dem Regler, und ein toter Balken wäre dort schlimmer als gar keiner: Die
    Lehrkraft stellte die Empfindlichkeit gegen ein eingefrorenes Bild ein.
  - **Die Leiste bricht um** (`flex-wrap`). Beim Nachmessen nach dem Umbau gefunden: Sie
    braucht 589 px, und der Körper hat `overflow: hidden` – auf einem 375-px-Schirm stand
    der **Pause-Knopf** von 494 bis 589 außerhalb des Bildes, und es gab nicht einmal eine
    Bildlaufleiste, die es verraten hätte. Ausgerechnet der Knopf, den nur die Lehrkraft
    braucht. **Wort für Wort derselbe Fehler wie in der Fußzeile des Bingos** – dort steht
    er seit Oktober 2026 beschrieben, geprüft hat ihn nie jemand. Der Pegel in der Leiste
    hatte die Not vorher um weitere 120 px verschärft.
    Gemessen: 375 px → zwei Reihen, 92 statt 57 px hoch, nichts außerhalb; 1024 px →
    unverändert einreihig. Die Probe im Test ist eine **Quelltextprobe** – jsdom hat keine
    Layout-Engine, `getBoundingClientRect` liefert dort überall Nullen.
  - **Die Empfindlichkeit ist ein ABSTAND, kein Pegel.** Die Zahl am Regler sagt, wie viel
    lauter als der geeichte Raum es werden darf – und weil ein dB-Abstand ein Verhältnis ist,
    gilt sie unabhängig davon, wie empfindlich das Mikrofon des jeweiligen Geräts ist.
    Der Bereich lief zuerst von 3 bis 20 und war damit zu streng: **20 dB über einem stillen
    Raum IST schon Zimmerlautstärke**, am obersten Anschlag stieß also eine ruhige
    Partnerarbeit bereits an die Grenze; und 3 dB unten liegen innerhalb dessen, worum ein
    stiller Raum von selbst schwankt. Jetzt **5 bis 30, Voreinstellung 14** (vorher 9).
    Orientierungswerte, in dB über einem stillen Klassenraum und aus der Entfernung des
    Lehrergeräts gemessen, nicht aus einem Meter:

    | Was im Raum passiert | dB über dem stillen Raum |
    |---|---|
    | Blättern, Stifte, Stuhlrücken | rund 8 |
    | flüsternde Klasse | 10–15 |
    | Zimmerlautstärke, ruhiges Gespräch | gut 20 |
    | normale Unterhaltung | knapp 30 |

    Je 6 dB ist doppelter Schalldruck. **Die Namen sind wichtiger als die Zahlen**
    (`SCHWELLEN_LAGEN`: sehr streng / streng / mittel / großzügig / sehr großzügig, jeweils
    mit einem Satz dazu): Eine Lehrkraft denkt in „Flüsterphase", nicht in Dezibel.
    `test-silentium.js` prüft, dass **beide** Regler – Startbild und Pause – dieselben Grenzen
    haben (zwei Regler, die auseinanderlaufen, fallen sonst nie auf), dass jede Stellung einen
    Namen trägt und dass der oberste Anschlag über der Zimmerlautstärke liegt.
  - **Alle siebzehn Gäste haben ein Bild** (seit Oktober 2026). Wer keines hat, erscheint
    als Pergamentplättchen mit seinem lateinischen Namen – der Ersatz bleibt im Code, denn
    ein neuer Gast beginnt immer dort. **Pēgasus ist auf 240 statt 160 Bildpunkte Breite
    gebracht**: Er liegt quer, gezeichnet wird aber nach HÖHE, und bei 158 Punkten wäre er
    am Beamer (bis 186 hoch) hochskaliert worden.
    **Eine Vorgabe aus dem Code, die man beim Zeichnen kennen muss:** Die Breite wird bei
    **1,88 : 1** gedeckelt (`maxB = R.h * 0.16` gegen die Nennhöhe `R.h * 0.085`), und
    darüber schrumpft die HÖHE mit. Ein breites Bild wird auf der Wiese also kleiner, nicht
    größer – Pegasus darf die Flügel deshalb nur halb heben. Der Weg: Canva liefert 200×200 auf Magenta, `freistellen.js`
    macht daraus ein palettiertes PNG von 4–12 KB. **Nur Hintergründe gehen so nicht** – das
    Original ist signiert, die Vorschau mit 200 px zu klein.
    **Issa ist dasselbe Bild wie im Sprungspiel**, nur kleiner gerechnet (`issa_idle.png`,
    beschnitten und auf 160 px gebracht). Zwei Zeichnungen derselben catella wären ein Bruch,
    den die Klasse sofort bemerkt.
    `test-silentium.js` prüft jede Bildkennung gegen die Gästeliste und jede Datei auf
    Durchsichtigkeit. Grund: Ein Tippfehler in der Bildliste fällt sonst NICHT auf – der Gast
    erscheint dann einfach als Plättchen, und das ist ja der vorgesehene Ersatz. Gemerkt würde
    es erst in der Klasse.
  - **Wie groß jemand gezeichnet wird, steht nicht im Datensatz, sondern wird gerechnet.**
    Jeder Gast trägt seine wirkliche Höhe in Zentimetern (`hoehe`), `groessenFaktor()` macht
    daraus den Zeichenfaktor. Vorher standen dort von Hand geschätzte Zahlen, und die waren
    auseinandergelaufen: Der **Esel war mit 73 Bildpunkten je Meter Natur der kleinste Gast**
    der Wiese, der Sperling mit 340 der größte – gemessen. Das sieht man sofort, auch ohne
    sagen zu können, woran es liegt.
    Streng maßstäblich wäre aber auch falsch: Neben einem Esel von 130 Punkten bliebe der
    Sperling 16 Punkte hoch und wäre vom Pult aus nicht mehr zu finden. Deshalb die Wurzel
    dazwischen (`GROESSE_STAUCHUNG = 0.55`) – im Bild 5,7×, in der Natur 23×.
    `test-silentium.js` prüft die Reihenfolge (größer im Bild = größer in der Natur) und dass
    die Stauchung eine Stauchung bleibt: nicht flach, nicht maßstäblich.
  - **Vier Regeln dafür, wo jemand hintritt.** Alle gemessen, und alle fallen nicht auf,
    wenn sie fehlen – es erscheint ja nichts Falsches, sondern nichts.
    - **NIEMAND TRITT SEITLICH AUS DEM BILD** (`sichtbareBreite()`, Oktober 2026). Das
      waagerechte Gegenstück zur Regel direkt darunter – und es hat anderthalb Monate
      gefehlt. Auf **hohen, schmalen** Schirmen schneidet der formatfüllende Hintergrund
      links und rechts ab, `platzSuchen()` suchte sein x aber weiter im ganzen RAHMEN.
      Gemessen über 150 echte Läufe je Format: Auf dem **iPad im Hochformat ragten 20,2 %
      der Gäste seitlich heraus**, im schlimmsten Fall um 321 Bildpunkte – jeder fünfte
      Gast also halb oder ganz weg. Quer war nie etwas betroffen (0,0 %), und genau deshalb
      ist es nie aufgefallen.
      **Die halbe Breite der Figur gehört dazu**: `x` ist ihre Mitte, nicht ihr Rand. Ohne
      das blieben 3 % teilweise draußen – der Mittelpunkt lag brav im Bild, die Figur ragte
      trotzdem hinaus. Gerechnet wird mit der gedeckelten Breite (`R.h * 0,16`), der
      größtmöglichen, denn `platzSuchen()` kennt das Bild nicht.
      Die Verengung nach hinten (`enge`) bleibt davon unberührt: Sie gehört zum GELÄNDE und
      steht im Rahmen, nicht auf dem Schirm. Beides wird geschnitten, nicht ersetzt.
      **Warum es so lange überlebt hat:** Der Test prüfte für jedes Format nur die TIEFE
      („alle zwischen 0.52 und 0.94"), nie die Breite – eine Probe, die die halbe Frage
      stellt, sieht aus wie eine ganze. Jetzt prüft er beides, mit Gegenprobe
      (`gegenprobe-breite.js` baut beide alten Stände wieder ein).
      **DIESE GEGENPROBE WAR ZUFÄLLIG ROT – in 2 von 5 Läufen** (November 2026 gefunden,
      beim Gesamtlauf nach einer ganz anderen Änderung). Sie ist repariert, und daran
      hängen drei Lehren:
      - **Der Würfel ist jetzt GESÄT** (mulberry32, Saat 20261119, wie im Bingo –
        **kein `Math.random`**). Die Probe sucht einen seltenen Fall: Ein
        Gast ragt nur hinaus, wenn sein Platz zufällig dicht am Rand liegt, und
        `platzSuchen()` nimmt gerade den Platz mit dem GRÖSSTEN Abstand. Ungesät war die
        Gegenprobe mal rot, mal grün, ohne dass sich etwas geändert hätte. **Ein Test, der
        grundlos die Farbe wechselt, erzieht dazu, Rot zu ignorieren** – dieselbe Lehre wie
        bei Silentiums Häufigkeitsprobe, nur andersherum: Dort war die feste Grenze zu eng,
        hier war die Stichprobe zu klein für einen seltenen Fall. Welcher Würfel die Plätze
        liefert, ist für die Frage „ragt jemand aus dem Bild?" ohne Belang.
      - **DIE SCHWELLE WAR ZU LASCH, und das ist der eigentliche Befund.** Sie stand auf
        `halb * 0.5`: Ein Gast musste zu einem Viertel draußen sein, um zu zählen. Gemessen
        ragt im gesunden Stand über alle **2040 Platzierungen** hinweg aber **niemand**
        hinaus – der größte Überstand ist **exakt 0,000 px**. Die Regel ist also absolut,
        und jede Toleranz darüber war unbegründeter Schlupf, der genau den Schaden
        verdeckte, den die Gegenprobe sucht. Jetzt gilt ein halbes Pixel (Gleitkomma-
        schlupf). Damit findet sie **31 von 680 Gästen (bis 245 px)** für den Stand ohne
        Ausschnitt-Zuschnitt und **8 von 680 (bis 28 px)** für den ohne halbe Figurenbreite
        – dreimal hintereinander Zeichen für Zeichen dasselbe.
      - **Sie unterscheidet jetzt „grün geblieben" von „gar nicht gelaufen".** Beim Schärfen
        der Schwelle hat ein **Backtick in einem Kommentar INNERHALB eines Template-
        Literals** `test-silentium.js` unparsbar gemacht. Von der Gegenprobe aus sah das
        genauso aus wie ein Test, der den Schaden übersehen hat: In beiden Fällen fehlt das
        Muster, und sie meldete **VERPASST statt „kaputt"**. Sie prüft deshalb auf die
        Kopfzeile des Tests. (Die Backtick-Falle steht unter den Fallstricken schon für die
        Bash-Zeile – sie gilt genauso im Template-Literal.)
      **Dabei gefunden und NICHT repariert:** `gegenprobe-breite.js` hatte den
      Zeilenenden-Schutz nicht, den `gegenprobe-profil.js` seit November trägt. Ein
      `git checkout Silentium.html` brachte die Datei von LF auf CRLF (`git ls-files --eol`
      zeigt `i/lf w/crlf`), und schlagartig passte **kein einziger** mehrzeiliger Anker mehr
      – „Stelle nicht gefunden" statt eines Befundes. Hier ist er nachgerüstet. **Elf
      weitere Gegenproben haben ihn weiterhin nicht**; im Projekt liegen 17 CRLF-, 16 LF-
      und 2 gemischte Dateien, die Falle kann also jede davon treffen.
    - **Niemand tritt unter den Bildrand.** Der Hintergrund wird formatfüllend gezeichnet und
      auf breiten Schirmen oben und unten beschnitten. Gemessen bei 1280×663: Rahmen 1280×859,
      je 98 Punkte fallen weg, **13 % der Wiese liegen unter der Fläche**. Wer dort eintrat,
      war schlicht nicht da. `sichtbareWiese()` schneidet die Spanne am Ausschnitt zu; die
      TIEFE rechnet weiter mit `WIESE_HINTEN`/`WIESE_VORN`, denn die gehören zum Gelände und
      nicht zum Schirm. Die beiden iPad-Formate waren nie betroffen – es traf den Beamer.
    - **Wer flach am Boden liegt, bleibt vorn** (`nah: true`, bisher nur die Eidechse). Sie
      misst 160×47 Bildpunkte; über die Höhe bemessen und in der Breite gedeckelt wird daraus
      in der Bildmitte ein Streifen von 69×20 Punkten, ganz hinten einer von 28×8. Ein Gast,
      den niemand findet, ist kein Fund. Zur sonnenwarmen Mauer im Vordergrund passt sie
      ohnehin besser als in die Ferne.
    - **Der Platz wird ausgesucht, nicht gewürfelt.** `platzSuchen()` schlägt vierzehn Plätze
      vor und nimmt den mit der größten Lücke – gerechnet in Bildpunkten und von Rand zu Rand,
      damit zwei Sperlinge näher beieinander stehen dürfen als zwei Esel. Gemessen über 500
      volle Wiesen mit elf Gästen: **gewürfelt überschnitt sich in 88 % der Wiesen mindestens
      ein Paar** (im Schnitt 2,1 Paare, engste Lücke −27 Punkte), ausgesucht sind es 0 % und
      +49 Punkte. Auf dem Schirm sieht Klumpen nicht nach Zufall aus, sondern nach einem Fehler.
    Die Gegenprobe gehört bei beiden dazu: ohne sie wäre der Test auch grün, wenn gar niemand
    mehr in den Hintergrund käme und die Tiefe eingeebnet wäre.

Drei davon sind **Gruppenspiele** und folgen deshalb anderen Regeln als der Rest: Sie gehören
keiner Person, tragen im Hauptmenü **kein `progress-badge`**, und ihre Vollbild-Layouts schalten
das `min-height: 100vh` aus `theme.css` mit `min-height: 0` ab (siehe Fallstricke unten).

**Die Schleife im Hauptmenü, die die Fortschrittsbänder füllt, muss `if (!badge) return;`
enthalten.** Ohne das warf sie an der ersten Karte ohne Band - und `forEach` bricht dann GANZ
ab: **Sieben Karten dahinter** (Kastell, Villa, Pronomina, ViaRomana, Pendel, Arcus, Quiz)
blieben leer. Niemandem aufgefallen, weil ein leeres Band aussieht wie ein leeres Band.
Gefunden beim Einhängen des Bingos, `test-bingo.js` hält es fest.

- **Fliegenklatsche.html** – Brettspiel am Beamer für die ganze Klasse. Nicht überlappende
  Wortkacheln auf Marmortafeln (`assets/ui/marmor.png` per `border-image`, Randbreiten in **em**,
  damit der Rahmen von 9 bis 64 px Schrift mitwächst). Zwei Teams, Punkte von Hand.
  Kein Richtig/Falsch, deshalb **kein** `recordVocabAttempt`.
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

- **Bingo.html** – **Vokabel-Bingo** (Oktober 2026). Das erste Spiel, bei dem die ganze Klasse
  GLEICHZEITIG am eigenen Gerät spielt – und es braucht trotzdem keinen Server. Eine Datei,
  zwei Rollen: *Beamer: Wörter aufrufen* (Lehrkraft, ruft die lateinischen Wörter auf, führt
  die Aufrufliste) und *Mein Spielfeld* (4×4-Karte mit deutschen Bedeutungen).
  **Abgestimmt wird zwischen den Geräten NICHTS ausser der Lektionsspanne** – alle ziehen aus
  demselben Topf, und mehr als „bis Lektion 12" muss nicht synchron sein. Genau daran hängt,
  dass das Spiel ohne Backend funktioniert.
  - **Der Topf enthält nur Wörter mit EINDEUTIGER Bedeutung.** Sonst steht auf der Karte
    „rufen", die Lehrkraft ruft *vocāre* – und die Kachel stammte von *clāmāre*. Beim
    Nachprüfen stünde das falsche Wort da, und niemand könnte entscheiden, wer recht hat.
    Genommen wird die **erste** Bedeutungsangabe, abgeschnitten vor Komma, Semikolon und
    Klammer: „arbeiten, sich bemühen; (+ Abl.) an etwas leiden" passt auf keine Kachel,
    „arbeiten" schon. Gemessen kostet das wenig: bis L12 fallen 42 von 386 Wörtern weg
    (*et/-que/atque* für „und", *caedere/occidere* für „töten"), bis L22 68 von 625.
  - **Bei Bingo nennt die Karte die vier LATEINISCHEN Wörter ihrer Reihe.** Das ist die
    einzige Brücke zwischen Schülergerät und Aufrufliste – die Lehrkraft schlägt die vier
    nach, und fertig. Ohne diese Zeile müsste sie sechzehn deutsche Kacheln zurückübersetzen,
    und ein falsch gerufenes Bingo wäre nicht zu widerlegen. Ein Kartencode mit gesätem
    Zufall wäre die aufwendigere Alternative gewesen; vier Wörter tun es auch.
  - **Kein Vokabelkasten**, wie bei der Fliegenklatsche und aus demselben Grund: Das Gerät
    kann nicht prüfen, ob ein Kreuz zu Recht gesetzt wurde. `test-bingo.js` prüft das.
  - Die Bedeutung des aufgerufenen Wortes bleibt **verdeckt** und kommt nur auf Knopfdruck –
    sie gleich mitzunennen nähme dem Spiel die Übung.
  - Die Kacheln sind dieselben Marmortafeln wie auf dem Brett der Fliegenklatsche
    (`assets/ui/marmor.png` per `border-image`, Randbreiten in **em**). Markiert heisst
    gestempelt: eine Scheibe in `--pompeji` UNTER der Schrift (gemessen 7,41 für `--ink` auf
    der gestempelten Fläche, 6,34 für den Rand auf dem Marmor).
  - **Das aufgerufene Wort liegt auf der Schriftrolle, nicht auf der blanken Wand** – dieselbe
    dreiteilige Rolle wie das Satzfeld in Arcus. Aus dem Unterricht gemeldet und dann gemessen:
    Die Wand reicht von Weiss in den Steinen bis fast Schwarz in den Fugen, `--pompeji` steht
    darauf **zwischen 7,53 und 2,54** – je nachdem, wo ein Buchstabe gerade hinfällt. Am Beamer
    ist das Wort dann mal lesbar und mal nicht. Auf dem Pergamentband sind es gleichmässige
    **6,16** (und 11,24 für die Bedeutung in `#3b2a18`). Randbreiten in `clamp()`, damit die
    Rolle vom iPad bis zum Beamer mitwächst – bei festen Pixeln wäre die wellige Kante auf dem
    Beamer ein Strich.
  - **Die Fusszeile bricht um** (`flex-wrap`). Ohne das standen die drei Knöpfe auf einem
    375-px-Schirm nebeneinander von −45 bis 420: Der wichtigste, „Nächstes Wort", ragte links
    hinaus und war halb unerreichbar – und weil der Körper `overflow: hidden` hat, gab es nicht
    einmal eine Bildlaufleiste, die es verraten hätte.
- **Bomba.html** – ein geteiltes Gerät wandert im Kreis, Multiple Choice; wer die Bomba bei
  abgebrannter Lunte hält, verliert. Drei Regeln tragen das Spiel, alle drei nach Rückmeldung
  des Fachlehrers so entstanden – nicht ohne Not daran drehen:
  - **Die Lunte ist unsichtbar.** Keine Zahlen, aber auch **kein Balken**: Dort stand zuerst
    einer, und der war genau die Uhr, die es nicht geben darf – wer sieht, dass ein Viertel
    übrig ist, passt das Ende ab. Dauer je Runde gewürfelt (40–85 s). `luntenRest` darf das
    DOM an keiner Stelle erreichen; `test-bomba.js` prüft das, indem es die Kopfleiste bei
    voller und bei fast abgebrannter Lunte Zeichen für Zeichen vergleicht.
  - **Fehlschuss.** Der erste Fehler auf einer Karte zündet mit 50 %, der zweite auf derselben
    Karte sicher. Ohne diese Regel war ein Fehler folgenlos: Man klapperte alle vier Felder ab
    und lag am Ende immer richtig – Nichtwissen war gratis. Gezählt wird je **Karte**, nicht je
    Runde: Das Gerät wandert, niemand darf für den Fehler einer anderen Person haften.
  - **Kartenuhr.** Läuft die Zeit für eine Karte ab, zählt das wie eine falsche Antwort –
    dieselbe Fehlschuss-Regel, zwei Auslöser. Ohne sie lohnte sich Trödeln: Wer das Wort nicht
    weiß, steht beim Tippen vor 37,5 % Sofortverlust (75 % daneben × 50 % Zündung), Abwarten
    war dagegen billig. Bemessen wie im Circus (feste Denkzeit + Lesezeit aus dem, was auf der
    Karte steht, 3 Wörter/Sekunde): gemessen 10,4 s für kurze, 14,2 s für lange Karten. Sie ist
    absichtlich NICHT knapp – Raten ist hier teuer und soll es bleiben.
    Diese Uhr **darf** sichtbar sein, anders als die Lunte: Sie sagt nichts über den Stand der
    Bombe. Sie sitzt deshalb am Fuß der Frage-Karte, nicht oben bei der Bombe.
  - **Nur der ERSTE Versuch je Karte geht in den Vokabelkasten.**
  Die Bestleistung steht unter einem eigenen `localStorage`-Schlüssel (`ludi_bomba_best`), nicht
  in `saveGameResult`: Sie gehört der Gruppe, nicht dem Gerät.
  **Ton, zwei Fallen – beide am iPad aufgetreten:**
  - iOS gibt die Tonausgabe erst frei, wenn INNERHALB einer Berührung etwas abgespielt wurde.
    Einen `AudioContext` nur anzulegen reicht nicht – es braucht `resume()` **und** einen
    stummen Puffer in derselben Geste (`tonFreischalten()`).
  - **Der Lautlos-Schalter würgt WebAudio ab**, weil Safari es als Umgebungston führt, während
    Videos und Musik weiterlaufen. Bestätigte Ursache beim ersten Klassentest. Von der Seite aus
    weder erkennbar noch umgehbar: Der Kontext meldet brav `running`. Deshalb der Hinweis auf
    dem Startbildschirm. Wer das wirklich beheben will, muss den Ton über ein `<audio>`-Element
    statt über WebAudio erzeugen – dann läuft er über den Medienkanal, an dem der Schalter
    nichts ändert. Das hiesse Tondateien ins Projekt zu legen (oder als Daten-URI einzubetten).

Gelöscht/nicht mehr vorhanden (bewusst entfernt, falls in altem Stand noch auftauchend):
Bollwerk.html, Kastell_backup.html, Adventura.html, Possessiv.html, Tabularium.html,
LektionsCheck.html, Genitiv.html (Compone!) – alle redundant zu neueren/reichhaltigeren Spielen.

**`Quartett.html` (Quaterniō) ist im November 2026 dazugekommen** – anders als die sieben
oben nicht, weil es etwas doppelte, sondern weil es **seinen Zweck nicht erfüllt hat**:
„Es verwirrt die Schülis mehr, als dass es hilft" (Fachlehrer). Es stand vier Wochen, davon
die letzten zwei stillgelegt. Was daran zu lernen ist, steht unten bei „Klassische
Vokabelspiele digitalisieren".

**Mitgegangen sind seine Trophäen**, und das war ausdrücklich Teil der Entscheidung: die
Leiter *Kartensammler* 🃏 und die Kategorie *Wortfeld*. Eine Trophäe, die niemand mehr
füttern kann, ist dasselbe Ärgernis wie eine unerreichbare Höchststufe – nur dauerhaft.
Wer sie hatte, verliert sie; das ist der Preis. **Gelöscht wird dabei nichts**: Die Werte
liegen weiter unter `zaehler.quartette` und `categories.Wortfeld` im Speicher. Die
Kategorie wird in `getAchievementOverview()` über `STILLGELEGTE_KATEGORIEN` übersprungen –
ohne diese Liste stünde „Wortfeld" bei jedem weiter da, der es gespielt hat, nur mit dem
Ersatznamen aus `CATEGORY_META`, also ohne Symbol und ohne Erklärung.

**`Weitgereists` Leiter ist deshalb um eins heruntergerückt** (`[1, 3, 5, 7, 8, 9, 10]`
statt `[2, 4, 6, 8, 9, 10, 11]`): Quaternio zählte als eigene Gruppe, wer es gespielt
hatte, hat jetzt ein Spiel WENIGER – und wer genau auf einer Schwelle stand, verlöre eine
Stufe. Dieselbe Regel wie beim Umbau auf sieben Stufen: nach unten rücken, nie nach oben.
Elf Gruppen, Höchststufe bei 10, also mit zehn von elf Spielen erreichbar.

**Das Feld `thema` an den 342 Nomen BLEIBT**, obwohl nur das Quartett es gelesen hat.
Es ist fachlich sortierte Arbeit (zwölf Themen, genau eines je Wort), es kostet nichts,
und `test-thema.js` hält es weiter sauber. Wer ein Spiel sucht, das Wortfelder braucht,
findet die Daten fertig vor – **die Einstufungen sind allerdings nie gegengelesen worden.**

**`Lernzeit.html` und `lernzeit.js` (die VOKABELZEIT) sind im November 2026 wieder
herausgeflogen** – Entscheidung des Fachlehrers: „die hat sich nicht bewährt". Sie stand
einen Monat. Weg sind die beiden Dateien, die Karte ganz oben im Hauptmenü, die
Einbindung in zehn Spielen und die Trophäe *Stammgast* ⏱️.

*Was sie war:* ein Rahmen um mehrere Spiele – einmal die Lektionen wählen, dann ohne
Rückfrage Wortschatz und Formen im Wechsel, bis die Uhr abgelaufen war; 5, 10 oder 15
Minuten, die Spielfolge aus dem Datum gewürfelt, damit die ganze Klasse dieselbe hatte.

- **DASS DER AUSBAU EINE ZEILE JE SPIEL GEKOSTET HAT, IST DER EIGENTLICHE EINTRAG HIER.**
  Das tragende Prinzip war „ein Rahmen, kein Umbau": Kein Spiel wusste, dass es Teil einer
  Vokabelzeit war. Das Modul griff an genau zwei Stellen an, die es ohnehin schon gab –
  `LessonFilter.show` und der Haus-Knopf –, und beide gehörten nicht den Spielen. Deshalb
  war das Entfernen zehnmal `<script src="lernzeit.js">`, eine Karte und eine Trophäe:
  keine Rundenschleife zurückzubauen, keine Leiste in acht Vollbildspielen neu
  auszurichten, kein Spiel neu zu prüfen. **Ein Format, das sich so billig wieder ausbauen
  lässt, darf man ausprobieren** – und umgekehrt: Hätte jedes Spiel eine
  Fortschrittsleiste bekommen, stünden jetzt zehn halb zurückgebaute Spiele da. Die
  damalige Begründung gegen die Leiste war der fehlende Rand; billig rückbaubar zu sein
  war ein Nebenprodukt und ist im Rückblick der größere Gewinn.
- **Teuer war nicht der Code, sondern die TROPHÄE.** *Stammgast* geht mit, aus demselben
  Grund wie *Kartensammler* bei Quaternio. Nur hängen an der Trophäenzahl auch die
  Schwellen der Ehrentitel, und die sind gemessen – die Messung ist deshalb neu gelaufen
  (`probe-titel.js`, Tabelle weiter unten). **Eine Trophäe anzulegen kostet drei Zeilen und
  bindet die halbe Trophäenseite.** Wer das nächste Format baut, wartet damit, bis es sich
  im Unterricht gehalten hat.
- **DER „HAUS-KNOPF-FEHLER" WAR KEINER – aufgeklärt beim Ausbau, November 2026.** Im Buch
  stand seit Oktober, der Klick auf den Haus-Knopf komme auf mehreren Seiten „gar nicht zum
  Zug", nachweislich auch ohne Vokabelzeit, und die Ursache sei im Projekt nicht zu finden.
  Sie steht im Knopf selbst:

  ```html
  <a href="index.html" id="global-menu-btn"
     onclick="return confirm('Zurück zum Hauptmenü? Der aktuelle Fortschritt …')">🏠</a>
  ```

  **Ein `onclick`, das `false` zurückgibt, bricht den Link ab** – und in einem gesteuerten
  Browser wird jeder Dialog automatisch WEGGEKLICKT, `confirm()` liefert also `false`. Auf
  dem iPad erscheint die Rückfrage, die Schülerin tippt „OK", und es geht ins Menü. Gemessen
  am Verhalten: `confirm` auf `true` umgebogen → der Klick führt auf `index.html`; die elf
  Seiten MIT Rückfrage (Arcus, Circus, Duell, Issa, Kastell, Pendel, Principia, Pronomina,
  Quiz, ViaRomana, Villa) verhalten sich alle so, die fünf OHNE (Bingo, Bomba,
  Fliegenklatsche, Memoria, Scrīnium) führen schon auf den einfachen Klick weiter.
  **Genau das meinte „auf mehreren Seiten".**

  Zwei Lehren, und die zweite ist die unangenehme:
  1. **Ein gesteuerter Browser ist kein Mensch.** Er beantwortet keine Dialoge, er
     verschluckt sie – und was danach nicht passiert, sieht wie ein Fehler aus. Wer im
     Browser etwas prüft, das an `confirm`, `alert` oder `prompt` hängt, biegt die Funktion
     vorher um und schreibt dazu, dass er es getan hat.
  2. **„Im Projekt nicht zu finden" war eine Vermutung und stand als Befund im Buch.** Der
     eigene Handler in `lernzeit.js` war daraufhin gebaut – und er hat die Rückfrage
     **stillschweigend abgeschafft**: Wer während einer Vokabelzeit auf den Haus-Knopf tippte,
     verlor seine Runde ohne Nachfrage. Eine Notlösung gegen einen Fehler, den es nicht gab,
     hat also eine Absicht zerstört, die es gab. **Ein ungeklärter Befund gehört als FRAGE
     ins Buch, nicht als Tatsache** – sonst baut der Nächste darauf.
- **Was an Messungen bleibt:** Der Spielvorrat ist schief – schon bei „bis L2" stehen VIER
  Formenspiele bereit, aber nur ZWEI für die Bedeutung (Circus und Issa; Quaternio war das
  dritte). Wer wieder etwas baut, das Spiele mischt, muss die Art je Platz festlegen,
  sonst kommen vier Bedeutungsspielen hintereinander heraus.
- **Die Tests sind nicht gelöscht, sondern abgelegt** in
  `latein-tests/_abgelegt/vokabelzeit/` (Test, Gegenprobe mit vierzehn Schäden, zwei
  Proben und `einbau-lernzeit.js`, das die Einbindung wiederherstellen könnte).
  `latein-tests` steht nicht unter Versionskontrolle – gelöscht wäre endgültig. Sie liegen
  **ausserhalb** des Hauptordners, damit der Gesamtlauf (`test-*.js`) sie nicht findet.
- Stehengeblieben sind zwei Dinge mit Absicht: der `passt()`-Export in `lessonFilter.js`
  (siehe oben) und der aufsummierte Wert unter `zaehler.lernzeiten` im Speicher – er
  schadet dort nicht und wird nur noch gelesen, wenn es die Trophäe wieder gibt.

## Die Familie Cornelia

Aus dem Lehrbuch, mit den Längen so, wie sie dort stehen. Sie taucht in Silentium auf
und wird in weiteren Spielen gebraucht – **hier nachschlagen, nicht aus dem Gedächtnis
schreiben.**

| Rolle | Name |
|---|---|
| avus | Pūblius Cornēlius Fīrmus |
| pater | Quīntus Cornēlius Prīscus |
| māter | Valeria |
| fīlius | Aulus Cornēlius Faustus |
| fīlia | Cornēlia |
| serva | Dēlia |
| servus | Lycus |
| catella | Issa |

Die catella heißt **Issa** – dieselbe wie im Sprungspiel. Martial besingt eine Hündin
dieses Namens, und darauf spielt auch das Spiel an.

## Wichtige Konventionen & bekannte Fallstricke

- **Makronfehler kommen vor**: In der Vokabeldatenbank fanden sich mehrfach fehlende Längen
  (*instruere*→*īnstruere*, *multi*→*multī*, *amicus*→*amīcus*). Bei Unsicherheit lieber
  nachschlagen/prüfen als blind übernehmen.
- **`gram_clue`-Format für Nomen-Ausnahmen**: i-Stamm-Gen.-Pl.-Ausnahmen stehen als
  `"(Gen. Pl. XXX)"` im `gram_clue`-Text und werden von `NounEngine` automatisch geparst – NICHT
  hartkodieren, sondern im Datensatz ergänzen (z.B. bei *mors*, *bōs* nachträglich gefunden).
- **Defektive Nomen** (*vīs* u.a.) liefern `null` für fehlende Kasus – IMMER prüfen, bevor eine
  Form als Distraktor/Zielwort verwendet wird, sonst tauchen `null`/`undefined` im UI auf.
- **Pluralia tantum haben GAR KEINEN Singular** (Oktober 2026 repariert). Das abschließende
  `Pl.` in `middle` (`"ruīnārum f. Pl."`) sagt: Die Form davor ist der Genitiv **Plural**.
  `parseMiddle` hat den Marker zwar erkannt, aber **weggeworfen** – der Genitiv Plural ging
  als `genSg` weiter, und die Deklination zog ihm die Singular-Endung ab. Aus *ruīnārum*
  wurde der Stamm *ruīnār-* und daraus *ruīnārae*, *ruīnārārum*, *ruīnāram*.
  **Gemessen: 20 von 24 Pluralia tantum waren betroffen** – *castra* → *castrōrua*,
  *litterae* → *litterārae*, *vīrēs* → *vīriēs*, *arma* → *armōrua*. Diese Nicht-Wörter
  standen im Formen-Kastell als Zielform UND als Distraktor. Gefunden wurde es nicht beim
  Lesen, sondern weil in Scrīnium *„ruīnārārum"* auf einer Rolle stand.
  Jetzt gilt: **Singular komplett `null`** (wie bei *vīs* die fehlenden Kasus), und zwei
  Formen werden gar nicht geraten – der Nominativ Plural IST das Lemma, der Genitiv Plural
  steht in `middle`. Abgeleitet werden nur Dativ, Akkusativ und Ablativ.
  Mehrwortige Lemmata (*patrēs cōnscrīptī*) lassen sich nicht über einen Stamm beugen; dort
  bleiben Dativ/Akkusativ/Ablativ `null` – **lieber eine Lücke als eine erfundene Form**.
  Folge, die man kennen muss: Die `SentenceEngine` verlangt in `mitKasus` Singular UND
  Plural, also fallen Pluralia tantum jetzt aus dem Satzbau heraus. Das ist richtig so.
  `latein-tests/nomen-goldstand.js` hat den Umbau abgesichert: 342 Nomen vorher aufgenommen,
  **genau 24 geändert, 318 unberührt**. Dabei fiel auf, dass `test-caesar.js` stillschweigend
  annahm, jedes Nomen habe einen Nominativ Singular – die Annahme war die veraltete, nicht
  der Code.
- **EIN LEMMA, DAS SICH NICHT ÜBER EINEN STAMM ZERLEGEN LÄSST** (November 2026). Dieselbe
  Fehlerklasse wie `ruīnārārum` direkt darüber, nur in den Verben – und **463 von 39 628
  Katalogformen (1,17 %)**, die damit heute schon im Kastell und in Scrīnium auf dem Schirm
  standen. **Vier Klassen**, alle nach demselben Muster: Die Engine schneidet eine Endung ab
  und hält den Rest für einen Stamm.
  - **Zweiteiliges Perfekt** (*ausus sum*): `getPerfectStem` nahm „sum" für einen Stamm und
    konjugierte „su-" weiter – ***ausus suistī, ausus suerat, ausus suisse, ausus suerim***.
    Drei Lemmata, 75 Formen. **Die Maschinerie dafür war schon da**: Das Deponens bildet sein
    Perfekt längst periphrastisch (`adjStemFromDeponentPerfect` + `perfectPassiveFromStem`),
    nur hing sie an `gram_class === 'Deponens'`, und die drei tragen `e-Konjugation`.
  - **EIN HALBDEPONENS HAT GAR KEIN PASSIV**, und das war die vierte Klasse, die ich beim
    ersten Messen nicht gezählt hatte: *audeor, soleor, gaudeor*. Das Präsens ist aktiv, das
    Perfekt ist passivisch GEBILDET und aktiv gemeint – dazwischen ist kein Platz für ein
    Passiv. Aufgefallen ist es erst am Goldstand (*audēre* zeigte 56 weg gegen 25 neu).
    Von den drei erreichte nur *audēre* den Katalog: `gaudēre` und `solēre` sind `intrans`,
    `hatPassivFormen` siebt sie ohnehin aus.
  - **Mehrwortige Nomen** (*rēs pūblica, rēs familiāris, Circus Maximus*): ***reī pūblicērum,
    reī pūblicem, Circī Maximīs***. Die Lücken-Regel stand im Projektbuch schon, **aber nur
    auf dem Pluraletantum-Pfad** (`declinePluraleTantum`) – deshalb war `patrēs cōnscrīptī`
    gefangen und diese drei nicht. Jetzt gilt sie in `decline`, und stehen bleiben die **zwei
    Formen, die nicht geraten werden müssen**: der Nominativ IST das Lemma, der Genitiv steht
    in `middle` – genau der Vokabelheft-Eintrag.
    **Was das kostet, und es ist nicht nichts:** *rem pūblicam* ist in der Caesar-Lektüre
    häufig und fällt damit aus den Formenspielen heraus. Sauber wäre, **beide Wörter
    eigenständig und KNG-kongruent** zu beugen (Nomen + attributives Adjektiv, bei
    *rēs familiāris* i-Deklination). Das ist machbar und **steht als offener Punkt**, nicht
    als erledigt; bis dahin gilt „lieber eine Lücke als eine erfundene Form".
  - **Reflexive Lemmata** (*sē gerere, sē cōnferre*): zwei Fehler in einem Eintrag. Das
    Pronomen stand in jeder Person als `sē` (***sē gerō*** statt *mē gerō*), und **im Perfekt
    fiel es ganz weg** (*gessī*, *contulī*) – weil nur der Präsensstamm aus dem LEMMA
    geschnitten wird, der Perfektstamm aber in `perfect` steht und das Pronomen nie getragen
    hat. Deshalb wird es **vorangestellt, nicht ersetzt**: ohne Pronomen konjugieren, dann je
    Person `mē/tē/sē/nōs/vōs/sē`. Der Imperativ bekommt `tē`/`vōs`, der Infinitiv behält `sē`.
    Ein Passiv gibt es nicht – *mē geror* wäre sinnlos.
  - **NICHT ALLE MEHRWORTIGEN SIND BETROFFEN, und eine pauschale Lücke wäre der Fehler
    gewesen:** *grātiās agere* und *nōn ignōrāre* sind **durchweg korrekt** – der
    unveränderliche Teil reitet mit, in jedem Tempus. `test-zerlegung.js` prüft das als eigene
    Probe (5), und `gegenprobe-zerlegung.js` baut genau diesen Schaden ein.
    *grātiās agor* wäre zwar sinnlos, erreicht aber den Katalog nicht (`valenz: "dat"`), und
    *nōn ignōror* ist tadellos – also **keine Regel dafür**. Eine Regel für nichts kostet nur.
  - **`getPerfectStem` VERWEIGERT seitdem ein zweiteiliges Perfekt.** Die vier Verbraucher
    (Indikativ, Konjunktiv, Infinitiv, dazu `perfectActive`/`pluperfectActive`) brauchen alle
    eine Weiche; wer eine vergisst, bekommt jetzt eine Ausnahme statt still „su-". In der
    Gegenprobe greift genau das: Schaden 4 meldet „Konj. Perfekt warf", nicht „nicht
    periphrastisch" – der Riegel fängt die ungeroutete Stelle ab.
  - **ERKANNT WIRD AM DATENSATZ, NICHT AM `gram_clue`.** Die drei tragen dort
    „Semideponens: …" – aber das ist Prosa, und **kein Test liest Prosa**. Der Marker ist
    `/ sum$/` am `perfect`, also genau die Bedingung, unter der die alte Annahme bricht.
  - **DREI DER VIER WAREN FÜR 41 TESTS UNSICHTBAR – und sie blieben es nach der Reparatur.**
    Kein Spiel stürzte ab, kein Banner erschien, der Gesamtlauf blieb grün, vorher wie
    nachher. Dieselbe Lehre wie beim durchlässigen Boden: *„führt es irgendwohin?"* hat
    keiner gefragt. Deshalb gibt es `test-zerlegung.js`, und seine **Probe 1 ist die
    allgemeine**: Jede zusammengesetzte Verbform muss „Partizip + echte Form von *esse*" sein
    (nach Abzug der Lemma-Mitreiter) – 823 338 Formen über alle 45 Stufen, 6005 davon
    zusammengesetzt. Das hätte den Fehler gefunden und findet den nächsten dieser Art.
    **Probe 0 zählt, dass die vier Mengen nicht leer sind**: Ein Test, der nichts findet,
    sieht aus wie ein Test, der besteht.
  - **Drei Testfehler beim Bauen, alle dieselbe Sorte:** Probe 1 nahm das erste Wort einer
    Form als Mitreiter an – bei einem reflexiven Lemma steht dort aber das Pronomen und das
    VERB an zweiter Stelle. Die gezielte Suche nach „su…/ser…" meldete jedes korrekte Perfekt
    Passiv, weil **`sum` selbst mit „su" anfängt** und *servātus* mit „ser". Und die
    mehrwortigen NOMEN sind von Natur aus zweiteilig, gehören also nicht in eine Probe über
    Hilfsverben. Jedes Mal war der Test falsch, nicht die Engine.
  - Abgesichert mit `scratchpad/engine-goldstand.js` nach der Projektmethode („erst
    aufnehmen, dann vergleichen"): **17 318 von 17 507 Wort-Stufen-Kombinationen unberührt**,
    geändert genau die acht gemeinten Lemmata. Gegenprobe vorweg – ein einziges geändertes
    Zeichen in einem Label schlug in 8497 Kombinationen und 341 Lemmata durch.
  - **Dabei gefunden und NICHT angefasst:** *nōn ignōrāre* trägt `perfect: "nōn īgnōrāvī"` –
    Lemma ohne, Perfekt **mit** Makron auf dem i. Eines von beidem ist falsch (Pontes schreibt
    *ignōrāre*); das ist eine Entscheidung über den Datensatz, keine über die Engine.
- **Testverfahren**: Jede Änderung wird vor Auslieferung mit jsdom getestet (Syntax-Check per
  `node --check`, dann funktionaler Test durch Laden der HTML-Datei mit `runScripts: 'dangerously'`).
  localStorage funktioniert unter `file://`-URLs in jsdom nicht zuverlässig – bei Bedarf mit
  In-Memory-Ersatz oder `http://`-Basis-URL umgehen.
  Testumgebung liegt in `C:\Users\konra\latein-tests` (Node + jsdom), bewusst AUSSERHALB des
  OneDrive-Ordners – `node_modules` gehört nicht in die Synchronisierung und nicht ins Repo.
  Wiederverwendbare Testbasis dort: `harness.js` (`loadScripts([...])` → `{ ev, errors }`).

  **Drei Tests prüfen quer über alle Spiele** (Oktober 2026, entstanden aus gehäuften
  Fehlermeldungen; sie haben beide Ursachen gefunden, die die bestehenden Tests nicht sahen):
  - `test-start.js` – startet JEDES Spiel über seinen echten Weg, mit gemocktem Lektions-
    filter, für jede einzelne Lektion und für Bereiche. Gesucht wird nur: Wirft es, statt
    sauber abzulehnen?
    **Er führt die Spiele als Liste von Hand – und prüft seit Oktober 2026, dass die Liste
    VOLLSTÄNDIG ist.** Memoria war beim ersten Lauf nicht darin, und der Test blieb grün:
    Er prüft ja nur, was in der Liste steht. Seiten ohne Runde (Hauptmenü, Trophäen, Quiz,
    Silentium, diagnose) stehen in einer begründeten Ausnahmeliste; alles andere muss
    aufgenommen werden, sonst schlägt er fehl.
    Startfunktionen mit Argument (Memorias Feldgröße) laufen über `argumente` und werden
    damit in allen Varianten durchgespielt. **Gleich beim Aufnehmen hat er zugeschlagen:**
    Ohne Argument lief `starte(undefined)` und stürzte in allen 49 Auswahlen ab.
  - `test-antworten.js` – spielt Issa und das Kastell über jede Auswahl durch und prüft, was
    eine Schülerin SIEHT: vier Antworten, keine leere, **keine zwei, die gleich aussehen**,
    genau eine richtige.
  - `test-issa-lauf.js` – taktet den echten Spielablauf Bild für Bild (Physik, Kamera,
    Gegenstände, Herzverlust, Wiederholung) über 40 Auswahlen.
    **EIN TEST, DER VIEL LÄUFT, PRÜFT DESHALB NOCH NICHTS** (November 2026 aufgefallen):
    Er steuerte Issa **zufällig** – und kam damit gemessen auf **7 Meter Höhe**, die
    Gegenstände-Probe sogar auf **0**. Er hat also 30 000 Bilder lang den Startbereich
    getaktet und nie den Turm: keine Antwort-Reihe aus der Höhe, keinen Katapultwurf über
    eine Frage hinweg, keinen Sturz. Seitdem gibt es `window.steuere()` – einen
    Steuermann, der im Steigen auf die nächste Plattform über Issa zielt und im Fallen
    auf die nächste darunter. **Im Fallen nach unten zu zielen ist der Punkt**: Die erste
    Fassung zielte immer nach oben, trieb an der Plattform unter sich vorbei und kam
    keinen Meter hoch. Jetzt: **1211 Meter**. Die Zufallssteuerung läuft in der Hälfte
    der Läufe weiter – sie ist das Kind, das wild drückt, und findet anderes.

  **Für einen reinen Umbau: erst aufnehmen, dann vergleichen.** Als der Formenkatalog aus
  `Kastell.html` nach `formen.js` wanderte, durfte sich NICHTS ändern. Dafür nimmt
  `latein-tests/formen-goldstand.js` vorher auf, was das Kastell zu 640 Wort-Lektions-
  Kombinationen erzeugt (35 249 einzelne Formen mit Label, Gewicht und Merkmalen), und
  vergleicht danach Zeichen für Zeichen. Gegenprobe vorweg: Ein einziges geändertes Zeichen
  in einem Label schlug in 128 Einträgen durch – erst damit war die Aufnahme etwas wert.
  Die Nomen-Slots entstehen inline und werden sofort weitergereicht; statt sie nachzubauen
  (was genau die Fehlerquelle wäre, die der Test finden soll) fängt die Aufnahme die
  Übergabe an `buildRoundFromSlots` ab.
  **Der Goldstand ist ein WERKZEUG, kein Dauertest** – er würde den Katalog einfrieren, und
  der soll sich ändern dürfen. Den Vertrag prüft `test-formen.js`: dass jeder Slot eine
  echte Form, ein Label und Merkmale aus bekannten Mengen hat, und dass das Gating hält –
  jede Probe mit Gegenprobe, sonst wäre „kein Passiv vor L15" auch grün, wenn es gar kein
  Passiv mehr gäbe.
  **Und die Grenze des Verfahrens, teuer gelernt:** Der Goldstand deckt nur ab, was er
  AUFRUFT. Beim Herausschneiden ging `buildVerbRound` mit verloren – es stand zwischen zwei
  Blöcken, die beide wegsollten. Der Goldstand blieb grün, weil er `verbSlots` direkt
  aufruft und die Runde gar nicht baut; gefunden haben es `test-kastell.js` und
  `test-gating.js`. Ein Goldstand ersetzt die anderen Tests nicht, er ergänzt sie.

  **Was daran neu ist:** Die bisherigen Tests prüften, ob ein Spiel das RICHTIGE tut. Diese
  drei prüfen, ob es etwas FALSCHES zeigt – und genau dort lagen beide Fehler. Keiner von
  beiden war ein Absturz; kein einziges Spiel stürzt ab. Wer der Fehlermeldung „es kommen
  Fehler" nachgeht, sucht deshalb besser nach dem, was auf dem Schirm steht, als nach einer
  Ausnahme im Protokoll.
  Zwei Fallstricke, die dabei jedes Mal zuschlagen:
  - **`window.eval(quelltext)` funktioniert NICHT** zum Laden der Projektdateien. Deren Globals
    (`globalVocabularyPool`, `NounEngine`, `VerbEngine` ...) sind top-level `const` – solche
    Bindings landen weder auf `window`, noch überleben sie den eval-Scope. Die Dateien müssen als
    echte `<script>`-Tags in die Seite; der Zugriff läuft danach über `window.eval('name')`.
  - **Beim Inlinen die Sequenz `</script` escapen.** `nounEngine.js`, `verbEngine.js`, `progress.js`
    und `achievementToast.js` enthalten sie im Einbinde-Hinweis-Kommentar. Im Browser harmlos (die
    Dateien werden per `src` geladen), beim Inlinen bricht der HTML-Parser dort das Script-Tag ab –
    die Datei lädt dann still nur zur Hälfte.
    **`fehlerbanner.js` hätte die fünfte werden können** und schreibt den Hinweis deshalb mit
    einem Schrägstrich (`<\/script>`). Wer ein neues Modul anlegt, macht es genauso – die Falle
    muss nicht noch einmal aufgestellt werden.
  - **Patch-Skripte: erst auf LF vereinheitlichen, DANN auf die Zeilenenden der Datei
    bringen.** Wer einen schon mit CRLF verbundenen Text noch einmal umwandelt, erzeugt
    `\r\r\n`. Beim Lesen fällt das nicht auf, im Browser auch nicht – aber git erkennt die
    Datei dann nicht mehr als Text (`git ls-files --eol` zeigt `i/-text`), die Normalisierung
    von `core.autocrlf` fällt aus, und der nächste Commit schreibt die ganze Datei neu: bei
    `progress.js` waren es 513 Zeilen raus und 513 rein für 79 wirklich geänderte. Nach einem
    Commit mit auffällig vielen Zeilen lohnt ein Blick in `git show --stat`.
  - **Backticks und `${...}` überleben die Bash-Zeile nicht.** In einem `node -e "..."` frisst
    die Shell beides – aus einem Kommentar wird eine leere Klammer, aus einer Vorlagenzeichen-
    kette ein Aufruf, den es nicht gibt. Beides ist in dieser Sitzung zweimal passiert.
    Patch-Skripte deshalb als DATEI schreiben und dann `node datei.js` aufrufen.
  - **Was ein EREIGNIS anfassen kann, bekommt seinen Wert bei der DEKLARATION** –
    nicht erst beim Spielstart. In IssaJump hingen `keydown`/`keyup` seit dem Laden am
    Fenster, `keys` bekam sein `{}` aber erst in `resetGame()`. Zwischen Laden und
    Rundenstart war es `undefined`, und **jeder Tastendruck auf dem Startbildschirm oder in
    der Lektionsauswahl warf**:

    ```
    TypeError: undefined is not an object (evaluating 'keys[e.key] = true')
    ```

    Von einer Schülerin gemeldet (Oktober 2026, mit Bildschirmfoto). Also genau dort, wo
    jede Stunde anfängt und wo jemand ungeduldig auf die Pfeiltaste drückt – und deshalb
    häufig. `test-vorm-start.js` drückt jetzt Tasten, dreht das Gerät und klickt alles
    **Sichtbare** an, bevor irgendetwas begonnen hat, und zwar auf jeder Seite des Projekts.
    In der Gegenprobe meldet er den Originalfehler 88-fach.
    **Beim Erweitern dieses Tests:** Nur anfassen, was ein Mensch auch treffen kann. Die
    erste Fassung klickte stumpf jeden Knopf im Dokument – auch die Antwortknöpfe, die vor
    der ersten Runde ausgeblendet sind, und die hinter dem Lektionsfilter-Overlay. Neun
    falsche Alarme, kein einziger echter Befund.
  - **jsdom kennt `innerText` nicht.** Die Spiele setzen Texte fast überall per `.innerText`; in
    jsdom legt das nur eine gewöhnliche JS-Eigenschaft an, statt den DOM-Text zu ändern.
    `.textContent` liefert deshalb weiter den HTML-Platzhalter – ein Test, der `textContent` prüft,
    prüft nichts. Stattdessen die Eigenschaft selbst lesen (`el.innerText`).
- **Bild-Assets**: Cartoon-Stil, "children's book style, simple clean lines", auf Magenta-Hintergrund
  generiert und dann per HSV-basiertem Colorkey freigestellt, skaliert und als JPEG (Hintergründe)
  oder PNG (transparente Elemente) gespeichert.
  Das Freistellen lief früher über Python/PIL – Python ist auf dieser Maschine nicht mehr
  installiert. Ersatz ist `latein-tests/freistellen.js` (sharp):
  `node freistellen.js quelle.jpg ziel.png --breite 900 --tolerance 30`, mit `--info` nur messen.
  Es leitet den Hintergrundfarbton aus den vier Bildecken ab, statt #FF00FF anzunehmen – die
  Generatoren liefern oft ein abweichendes Magenta (gemessen 322° und 333°). Ausgabe ist
  palettiertes PNG mit 128 Farben; bei diesen flachen Flächen spart das rund 85 % ohne
  sichtbaren Verlust.

- **Die Bilder-Diät** (Oktober 2026): `assets/` wog **7,84 MB**, jetzt 4,3 MB – bei einer
  Seite ohne Server ist das die Ladezeit über das Schul-WLAN. Der Befund dahinter ist
  simpler, als er klingt: **Die beiden grössten Dateien hatten gar keinen Alphakanal.**
  `circus/background.png` (1,27 MB) und `issajump/background.png` (834 KB) waren PNG ohne
  jeden Grund – als JPEG sind es 164 und 62 KB. Dazu `heart_full.png` mit 146 KB, während
  `heart_empty.png` bei *genau denselben Maßen* 3 KB wiegt: eine Datei, die schlicht nie
  durch `freistellen.js` gelaufen war.
  Gemacht wird das mit `latein-tests/bilder-diaet.js` (`--schreiben` ersetzt wirklich).
  Alle `ui/`-Assets sparen **0 %** – die sind längst palettiert, dort ist nichts zu holen.
  - **Die Qualitätsstufe wird NICHT gesetzt, sondern gemessen.** Eine feste Stufe ist für
    einen flachen Zeichentrickwagen zu hoch und für einen feinkörnigen Hintergrund zu
    niedrig. Das Werkzeug geht die Leiter hoch, bis die Abweichung unter der Schwelle liegt.
  - **Verglichen wird leicht WEICHGEZEICHNET** (1,2 px) – und das ist der Punkt, an dem die
    erste Fassung danebenlag. Punktgenau verglichen, fiel der Circus-Hintergrund bis
    Qualität 98 durch, obwohl dort nichts zu sehen ist: Er hat einen mittleren Sprung von
    **20,7/255 zum Nachbarpunkt** (Issas: 4,5) und 163 000 verschiedene Farben. Die Messung
    strafte JPEG also dafür ab, dass es Feinkorn glättet – für genau das, wofür es gemacht
    ist. Streifenbildung überlebt das Weichzeichnen, denn sie ist ein **großflächiger**
    Fehler; verziehen wird nur das Korn.
  - **DER MASSSTAB, DEN ERST DIE GEGENPROBE ERZWUNGEN HAT: der Maximalausschlag.** Mit
    Mittelwert und Anteil allein kamen zwei offensichtlich zu starke Fassungen durch –
    Issas Hintergrund bei Qualität 25 (Mittel 1,87, 2,6 % deutlich) und ein Wagen auf acht
    Farben (1,28 / 2,1 %). Beide sehen harmlos aus, wenn der Fehler auf wenigen Kanten
    sitzt. Die Maxima trennen sauber: brauchbare Fassungen bleiben **unter 22**, die zu
    starken liegen **ab 45**. `gegenprobe-diaet.js` hält das fest. Ein Riegel, an dem nichts
    hängenbleibt, prüft womöglich nichts – das war hier keine Floskel, sondern der Befund.

- **`test-assets.js` prüft, dass jede Bildreferenz auf eine Datei zeigt, die es gibt.**
  Eine tote Referenz **stürzt nicht ab** – der Browser lädt das Bild einfach nicht, und auf
  dem Schirm fehlt lautlos etwas. Dieselbe Fehlerklasse wie bei `test-antworten.js`: nicht
  „wirft es?", sondern „fehlt da was?". Zwei Fallstricke, beide beim ersten Lauf aufgetreten:
  - **Nur in ZEICHENKETTEN suchen.** Stumpf im Text gesucht, traf der Test Silentiums
    Kommentar, der Circus’ Hintergrund als Größenvergleich erwähnt – gemeldet als tote
    Referenz, wo gar keine ist.
  - **Ein PRÄFIX muss selbst etwas treffen.** Villa baut seine Stufen als
    `'assets/villa/villa_stage_' + stufe + '.jpg'`. Macht man daraus `villa_stufe_`, trägt
    das keine Endung, wird also nie als Referenz geprüft – die sechs Bilder wären still
    unter „unbenutzt" gelandet und das Spiel hätte im Unterricht sechs leere Baustufen
    gezeigt. Gefunden hat das `gegenprobe-assets.js`, nicht das Lesen.
- **Es gibt genau ZWEI Knöpfe im Projekt**, beide vollständig in `theme.css` (September 2026).
  Die Unterscheidung ist nicht dekorativ, sondern eine Rolle:
  - **Porphyrrot heißt: hier wird gehandelt.** Runde starten, weiter, zurück, Werkzeug.
    Klassen `.start-btn .play-btn .nav-btn .btn-main .btn-close .end-btn .main-btn .werkzeug-btn`.
  - **Hell auf `--putz-hell` heißt: hier wird geantwortet.** Vier rote Flächen nebeneinander
    erschlügen die Frage darüber. Klassen `.race-btn .build-btn .antwort-btn .shield-btn
    .opt-btn .btn-opt .arena-btn .btn-syntax`.
  Dazu drei Zusatzklassen: `.zweitrangig` (der stille Knopf daneben), `.wiederholen`
  („Fehler wiederholen"), `.correct`/`.wrong` bzw. `.richtig`/`.falsch` am Antwortknopf.
  **Ein neues Spiel nimmt `.start-btn` und den passenden Antwortknopf-Namen** – die vielen
  anderen Namen sind Altlast, kein Angebot.

  Warum das hier steht: Derselbe rote Knopf stand unter **acht** Namen im Projekt, derselbe
  Antwortknopf unter **acht** weiteren – mit Radien von 6 bis 30 px, Rändern von 0 bis 3 px und
  in zwei Spielen noch dunkelrot mit Goldrand aus dem alten Theme. Geteilt war davon nur die
  Porphyrtextur, und auch die nur bei dreien: Wer `class="nav-btn"` schrieb, bekam die Textur
  und sonst nichts. `pruefe-theme.js` meldet seitdem zweierlei – eine Spieldatei, die Farbe
  oder Rand dieser Selektoren erneut setzt (Regel 5), und einen **neuen Knopfnamen**, den
  `theme.css` nicht kennt (Regel 6, mit begründeter Ausnahmeliste für die drei Knöpfe, die
  wirklich anders aussehen: Principias Antwortmünze, Arcus' Bronzetafel, IssaJumps Steuerpfeile).
  Maße darf ein Spiel weiterhin anpassen, Farbe und Rand nicht.

- **Drei geteilte Bausteine neben den Knöpfen** (ebenfalls September 2026, alle in `theme.css`):
  `.start-screen` (Erklärung plus Startknopf, fünfmal Zeichen für Zeichen gleich),
  `.options-grid` (zwei Spalten für die Antwortknöpfe, fünfmal) und **die Schicht** –
  eine fast deckende Lage hellen Putzes über dem Spiel, die es unter vier Namen gab:
  `.feedback-overlay`, `.start-overlay` (Bomba, Fliegenklatsche), `.overlay` (IssaJump),
  `.overlay-screen` (Villa). Echt verschieden ist daran nur zweierlei: Die drei
  Vollbildspiele haben keinen positionierten `.game-container`, über den sie sich legen
  könnten – ihre Schicht ist deshalb `fixed`. Und wer beim Laden schon sichtbar ist
  (Startbildschirm) und wer nicht (Rückmeldung, Endbildschirm).

  **Dabei gefundener Fehler, der leicht wiederkommt:** Ein mittig gesetzter Flexkasten
  (`justify-content: center`) mit `overflow-y: auto` schiebt zu hohen Inhalt nach **oben**
  aus dem Bild – und dorthin lässt sich nicht scrollen. In Bomba stand die Überschrift
  gemessen bei −23 px und war unerreichbar. Die Schicht schreibt deshalb `justify-content:
  center` und darunter noch einmal `justify-content: safe center`; ältere Browser verwerfen
  die zweite Zeile und behalten die erste.

- **Die Kopfzeile eines Spiels** ist `.seiten-titel` plus `.seiten-untertitel` aus
  `theme.css` – bewusst als Klasse, nicht als `h1`-Regel: Das Hauptmenü setzt seinen Titel
  in Marmorcreme auf die Bronzetafel, die Trophäenseite ohne Versalien. Eine `h1`-Regel
  im Theme würde beiden dazwischenfunken.

  Die zwei Klassen standen dort schon – und **keine einzige Datei hat sie benutzt**,
  während jedes Spiel seine eigene `h1`-Regel trug, sechs davon Zeichen für Zeichen gleich.
  Eine tote Regel in `theme.css` ist schlimmer als gar keine: Sie sieht aus, als wäre die
  Sache geregelt, und der nächste baut daneben seine eigene. `pruefe-theme.js` meldet
  deshalb seit jetzt auch **Klassen, die kein HTML benutzt** (Regel 7).

- **UI-Assets in `assets/ui/`** werden per `border-image` eingebunden, nicht per
  `background-size` – sonst verzerren Rahmen und Griffe beim Dehnen. **Die Schnittwerte in
  `border-image-slice` sind Bildpixel und skalieren NICHT mit**: Wird ein Asset ausgetauscht oder
  neu skaliert, müssen sie neu gemessen werden (inneres Feld suchen, Randbreiten ablesen).
  Vor dem Einbau den **Kontrast des inneren Feldes** gegen die Schriftfarbe messen. Gemessen:

  | Asset | inneres Feld | bester Kontrast | Verwendung |
  |---|---|---|---|
  | `pergament.png` + `rolle-links/rechts.png` | `#f6e8cb` | 11,3 mit `#3b2a18` | Satzfeld (Arcus) |
  | `tabula.png` | `#66543b` | 5,85 mit Creme | frei – gut für Überschriften |
  | `plaque.png` | `#aa754a` | 3,66 mit Dunkel | Knopf, Ruhezustand |
  | `plaque-richtig.png` | `#a6904f` | 4,60 | Knopf, richtig |
  | `plaque-falsch.png` | `#a39375` | 4,78 | Knopf, falsch |
  | `pergament-bogen.png` | `#fcebcd` | 12,25 mit `--ink` | Grundfläche `.game-container` |

  **`pergament-bogen.png` ist der Bogen, `pergament.png` das Band.** Nicht verwechseln:
  Das Band (900×175) ist für die Schriftrolle in Arcus, seine linken und rechten Ränder sind
  Schnittkanten, die dort hinter den Walzen verschwinden – auf einer hohen Fläche kämen sie
  zum Vorschein. Der Bogen (900×672) ist ein Blatt mit gerissenen Rändern und eingerollten
  oberen Ecken, Schnitt `107 100 157 114 fill`.
  Bei der Aufbereitung wurde die **Mitte absichtlich flach gemacht** (`latein-tests/pergament-aufbereiten.js`):
  Der Generator legt einen weichen Verlauf hinein, der beim `border-image` je nach Kastengrösse
  anders breitgezogen würde – und er hebelte die PNG-Kompression aus (600 KB statt 156).
  Die Randbreiten stehen in `clamp()`, nicht fest: Bei festen Pixeln frass der Rand auf einem
  320-px-Schirm 42 % der Breite (gemessen), jetzt sind es 26 %.
  **Achtung bei Karten AUF dem Pergament:** `--putz` steht zum Pergamentfeld bei **1,00** –
  die Füllung der `.notice-box` ist darauf farblich nicht mehr zu sehen, sichtbar bleibt sie
  nur durch Rand und Schatten. Wer dort eine Fläche absetzen will, braucht `--wand-tief` (1,41)
  oder dunkler.

  Die Plaques liegen in einem Mittelton, auf dem weder helle noch dunkle Schrift wirklich gut
  steht – für kurze fette Knopfbeschriftung reicht es, für Fließtext nicht. Das Pergament ist
  der klar beste Lesegrund.
  Die Schriftrolle ist dreiteilig: Das Pergamentband dehnt sich per `border-image`, die beiden
  Walzen sitzen als `::before`/`::after` an den Enden. Der Rand darf schmaler sein als der
  Schnitt – er muss nur die wellige Kante tragen, das schafft Platz für den Satz.
- **Personen sind gestaffelt wie die Kasus.** `VerbEngine.PERSON_LESSON` / `getKnownPersonIndices()`:
  L1 nur 3. Sg., L2 dazu 3. Pl., ab L3 alle. `getFormsForTempus()` liefert weiterhin alle sechs –
  die Engine rechnet, wer abfragt, filtert. Dieselbe Lücke wie vorher bei den Kasus: Das Kastell
  bot in L1 alle sechs Personen an.
  **Folge, die leicht übersehen wird:** In L1 gibt es damit nur EINE Verbform, in L2 drei. Für
  vier Antwortmöglichkeiten reicht das nicht – `startDefense()` fängt das ab und verweist auf
  L3. Wer am Gating dreht, muss diese Sperre mitdenken.
- **Lektions-Gating**: Jede Engine-Fähigkeit hat eine feste Einführungs-Lektion. Die
  verbindlichen Nummern stehen im Abschnitt „Lehrgang: was wann drankommt“ weiter unten –
  dort nachschlagen, nicht schätzen. Beim Ergänzen einer neuen Fähigkeit gehört die Nummer
  als benannte Konstante in die Engine und in `test-gating.js`.

  **Der wiederkehrende Fehler sitzt NICHT in den Engines.** Drei Gating-Lücken sind gefunden
  worden, alle drei nach demselben Muster: Die Engine kannte die richtige Zahl, das Spiel hat
  sie nur nicht gefragt.
  1. Kastell bot in L5 Ablative an (Nomenseite hatte gar kein Gating) – im Unterricht aufgefallen.
  2. Kastell bot in L1 alle sechs Personen an – beim Umbau der Distraktoren aufgefallen.
  3. Pronomina liess Demonstrativ- und Relativmodus in jeder Lektion starten. Das Spiel
     **fragte nach Lektionen und ignorierte die Antwort** – gefunden vom systematischen Test.
  4. ViaRomana zeigte immer alle sieben Satzglied-Knöpfe. Milder als die drei anderen –
     falsch antworten konnte man deswegen nicht –, aber vier unbekannte Begriffe auf dem
     Schirm einer 7. Klasse.

  Und einmal in die andere Richtung: Die `SentenceEngine` hielt die **Richtungsangabe**
  (`in`/`ad` + Akk.) bis L7 zurück, obwohl Pontes sie in **L3** einführt. Zu viel Gating ist
  genauso falsch wie zu wenig – nur fällt es niemandem auf, weil nichts Verbotenes erscheint.

  Deshalb prüft `test-gating.js` seit September 2026 nicht nur die Konstanten, sondern **was
  die Spiele anzeigen**: Runden bauen lassen, jede sichtbare Bezeichnung nachschlagen.
  Der Schiedsrichter dafür steht in `latein-tests/lehrgang.js` und **leitet seine Zahlen aus
  den Engines ab** – das ist kein Zirkelschluss, denn Engine gegen Lehrbuch prüft der
  Konstantenblock, hier geht es um Spiel gegen Engine. Der Schiedsrichter hat einen eigenen
  Selbsttest mit 28 Bezeichnungen; ein Prüfer, der falsch einordnet, meldet sonst Unsinn.
  Beide historischen Kastell-Lücken wurden testweise wieder eingebaut – beide werden gefunden.
  **Wer ein neues Formenspiel baut, hängt es dort mit an.**

## Lehrgang: was wann drankommt

Aus dem Inhaltsverzeichnis von *Pontes* übernommen – **die verbindliche Quelle für jedes
Lektions-Gating**. Nicht aus dem Gedächtnis ergänzen, sondern hier nachschlagen.

Die Transitio-Lektionen T1–T4 sind im Code als **Lektion 32–35** geführt (T1=32 … T4=35);
im Buch stehen sie nach L31 und können in beliebiger Reihenfolge bearbeitet werden.

| L | Syntax | Formenlehre |
|---|---|---|
| S | Subjekt/Prädikat, „verstecktes“ Subjekt, Substantiv als Prädikatsnomen | |
| 1 | **Akkusativobjekt** | Subst. Nom.+Akk. Sg. (o-/a-/kons.), Verben 3. P. Sg. |
| 2 | Kongruenz Subjekt–Prädikat | Subst. Nom.+Akk. Pl., Neutra o-Dekl., Vokativ, Verben 3. P. Pl., **Infinitiv** |
| 3 | adverbiale Bestimmung: Richtungsangabe | Verben 1.+2. P., *esse*, Personalpron. (1.+2.), Präp. + Akk. |
| 4 | Frage- und Aufforderungssätze | **Imperativ**, *posse* |
| 5 | Adjektiv/Substantiv als Attribut, Adjektiv als Prädikatsnomen, **KNG-Kongruenz** | Adjektive o-/a-Dekl., gem. Konjugation |
| 6 | **Genitiv als Attribut**, Possessivpronomina | **Genitiv**, Possessivpronomina |
| 7 | **Ablativ als adverbiale Bestimmung** (Ort, Herkunft, Begleitung, Mittel, Zeit) | **Ablativ**, *īre* |
| 8 | **AcI als satzwertige Konstruktion** | Adverbien zu Adj. der o-/a-Dekl. |
| 9 | **Dativobjekt**, Demonstrativpron. *is* | **Dativ**, *is* |
| 10 | Perfekt, **Zeitverhältnisse im AcI** | **Perfekt**, **Infinitiv der Vorzeitigkeit** |
| 11 | adverbiale Nebensätze | *hic*, *ille*, weitere Perfektbildungen |
| 12 | Imperfekt vs. Perfekt | **Imperfekt**, Neutra kons. Dekl. |
| 13 | Futur, Substantivierung von Adjektiven | **Futur I**, *ipse* |
| 14 | Plusquamperfekt | **Plusquamperfekt** |
| 15 | **Passiv** | Präsens/Imperfekt/Futur Passiv, **Infinitiv Präsens Passiv** |
| 16 | Relativsätze | Perfekt+Plusquamperfekt Passiv, **Infinitiv Perfekt Passiv**, **PPP**, Relativpronomen |
| 17 | relativer Satzanschluss | Adjektive i-Dekl. (*ācer, gravis, audāx*), Adverbien |
| 18 | **PPP (Vorzeitigkeit, Passiv) im Participium coniunctum** | |
| 19 | Genitiv possessivus/subiectivus/obiectivus/partitivus | Genitiv der Personalpron., *iste* |
| 20 | **PPA (Gleichzeitigkeit, Aktiv) im Participium coniunctum** | **PPA** |
| 21 | Akkusativ der Ausdehnung | e-Deklination |
| 22 | **Ablativus absolutus** | |
| 23 | Reflexivität im AcI, Satzgliedfunktion von AcI und Infinitiv | *velle* |
| 24 | Irrealis der Gegenwart und Vergangenheit | **Konjunktiv Imperfekt + Plusquamperfekt** |
| 25 | *ut*-Sätze (final, konsekutiv, Wunschsätze), *nē* / *ut nōn* | |
| 26 | *cum*-Sätze (temporal, kausal, konzessiv) | u-Deklination |
| 27 | **nominaler Abl. abs.**, Prädikativum | |
| 28 | gleichzeitige konjunktivische Nebensätze, Partizipien attributiv | **Konjunktiv Präsens** |
| 29 | vorzeitige konjunktivische Nebensätze, indirekte Fragesätze | **Konjunktiv Perfekt** |
| 30 | Konjunktiv im Hauptsatz (Optativ, Jussiv, Adhortativ, Prohibitiv) | *ferre* |
| 31 | Deponentien, **Partizip der Deponentien** | **Deponentien**, *fierī* |
| T1 (32) | Dativ finalis/commodi/possessivus | *nōlle* |
| T2 (33) | Verwendung des **Gerundiums**, Genitivus qualitatis | **Gerundium** |
| T3 (34) | Verwendung des **Gerundivums** (mit und ohne *esse*), Dativus auctoris | **Gerundivum** |
| T4 (35) | *(im vorliegenden Auszug des Inhaltsverzeichnisses nicht enthalten)* | |
| **Caesar (36–42)** | **Lektüre** – keine Lektionen, sondern die sieben Kapitel von *BG* I 1–7 | |

Wo diese Zahlen im Code stehen: `VerbEngine.TEMPUS_LESSON_AKTIV/_PASSIV`, `INFINITIV_LESSON`,
`IMPERATIV_LESSON`, `PPA_LESSON`, `KONJUNKTIV_LESSON`, `GERUNDIUM_LESSON`, `GERUNDIVUM_LESSON`
sowie `SentenceEngine.ATTRIBUT_LESSON/ADVERBIAL_LESSON/DATIVOBJEKT_LESSON/PASSIV_LESSON`.
`latein-tests/test-gating.js` prüft alle 22 Konstanten gegen diese Tabelle und dazu, dass die
erzeugten Sätze pro Lektionsgrenze nichts Verfrühtes enthalten.

## Offene Punkte / auf der Liste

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
    Wiederholungsrunde, verbucht aber seit November 2026 **nichts** (siehe seinen Abschnitt
    weiter unten) – seine Runde steht trotzdem in `test-wiederholung.js`, nur mit umgedrehter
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

- **Klassische Vokabelspiele digitalisieren.** Vom Fachlehrer ausgewählt (September 2026),
  noch nichts davon gebaut, Reihenfolge offen. Der harte Filter für alle: kein Server, kein
  Login – nichts darf Geräte untereinander abstimmen müssen. Jedes Spiel läuft entweder an
  EINEM Gerät oder am Beamer für alle.
  - ~~Vokabel-Bingo~~ – **gebaut** (Oktober 2026), siehe „Aktive Spiele" oben.
  - ~~Bomba~~ – **gebaut**, siehe „Aktive Spiele" oben.
  - ~~Memory~~ – **gebaut** (Oktober 2026) als `Memory.html`, siehe „Aktive Spiele" oben.
  - **Heißer Stuhl.** Die Klasse sieht das Wort am Beamer, eine Person nicht und muss es
    aus den Umschreibungen erraten.
  - **Quartett – gebaut (Oktober 2026), im November wieder gelöscht.** Es hat seinen Zweck
    nicht erfüllt: „Es verwirrt die Schülis mehr, als dass es hilft" (Fachlehrer).
    **Was daran zu lernen ist:** Das Spiel war technisch in Ordnung und gemessen fair
    (52 / 35 / 11 % Siegquote bei 100 / 80 / 50 % Trefferquote), es ist nicht an einem
    Fehler gescheitert. Es ist daran gescheitert, dass die eigentliche Lernfrage – „in
    welches Feld gehört dieses Wort?" – im Kartenspiel untergeht: Eine Partie dauert rund
    dreizehn Züge, und davon ist jeder nur ZU EINEM DRITTEL eine Zuordnung, der Rest ist
    Kartenverwaltung. Dazu kam die eine Stelle, an der es vom ganzen Rest der Arena
    abwich: Es brauchte eine Lektions-SPANNE, keine Einzellektion – im Unterricht ist die
    Einzellektion aber der Normalfall. **Vor dem nächsten Spiel dieser Art lohnt die
    Frage, wie viele Züge einer Partie wirklich Lernen sind.**
    Warum es ein EIGENES Feld brauchte, steht hier: **Hier stand bis Oktober 2026, das
    hänge an denselben Sachfeldern wie „Semantik Stufe 2" – ein Datenbestand, zwei Zwecke.
    Das ist falsch, und zwar an echten Daten geprüft.** Ein THEMATISCHES Feld „Krieg", wie
    Quartett es braucht, enthält im vorhandenen Wortschatz:

    | | |
    |---|---|
    | *imperātor, mīles, hostis, exercitus* | Personen |
    | *gladius, arma* | anfassbare Dinge |
    | *castra* | ein Ort |
    | *bellum, pūgna, victōria* | Abstrakta und Ereignisse |

    Für den Satzbau sagt das **nichts**: *gladium ferre* geht, *victōriam ferre* geht als
    Wendung, *castra ferre* nicht. Die thematische Achse und die Achse, die Sätze rettet,
    sind zwei verschiedene Achsen. Quartett braucht also ein **eigenes, zweites Feld** an
    den Nomen – die vorhandenen `feld`-Werte helfen ihm nicht.
    **Feld und Spiel sind seit Oktober 2026 da** (`thema` oben, `Quartett.html` in den
    aktiven Spielen). Zwölf Themen, 342 Nomen eingestuft:

    | mensch 42 | staat 41 | natur 41 | alltag 39 | krieg 33 | gefuehl 32 |
    |---|---|---|---|---|---|
    | **sprache 27** | **koerper 26** | **ort 26** | **zeit 13** | **spiele 12** | **religion 10** |

    - **Genau EIN Thema je Wort** (Entscheidung des Fachlehrers). Sonst wäre beim Quartett
      nicht zu entscheiden, auf welchen Stapel eine Karte gehört – und ein Streit darüber
      nicht zu schlichten. Der Preis: Manches ist Ermessenssache, und die 15 strittigsten
      tragen eine `notiz` in `thema.json`.
    - **Alle Tiere gehen zu `natur`**, auch die im Haus (*catella, canis, equus*). Eine
      Ausnahme für Haustiere wäre eine zweite Regel, die man sich merken muss, und das
      Quartett lebt davon, dass die Stapel vorhersagbar sind.
    - **DIE ZAHL, AN DER DAS SPIEL HÄNGT:** Ein Quartett braucht vier Wörter EINES Themas in
      der gewählten Spanne. Gemessen gilt das **ab L12 für alle zwölf Themen**; bis L10 nur
      für sieben, bis L6 nur für fünf. Wer das Spiel baut, muss die zu dünnen Themen aus
      der Runde nehmen oder die Auswahl ablehnen – wie Memoria es tut.
    - **Wie weit gegengelesen: GAR NICHT.** Die 342 Einstufungen sind meine erste Fassung.
      Die Prüfseite dafür baut `bau-thema.js` (ein Block je Thema, die strittigen gelb).
    - `test-thema.js` prüft Vollständigkeit, erfundene Lemmata, unbekannte Themen und die
      Vier-Wörter-Bedingung; `gegenprobe-thema.js` beschädigt die Zuordnung auf vier Arten
      und findet alle – und zwar über die ganze Kette aus `thema.json`, `einbau-thema.js`
      und Test.
    - **FÜR DEN SATZBAU BRINGT ES NICHTS, und das ist gemessen.** Die Erwartung war, dass
      thematisch stimmige Kombinationen besser lesbare Sätze ergeben. Über 391 Sätze bis
      L20 mit Subjekt UND Objekt: Nur **7,2 %** haben beide im selben Thema, verteilt auf
      97 verschiedene Themenpaare. Beim Durchlesen zeigte sich aber, dass die schiefen
      Sätze nicht deswegen schief sind: *bōs grātiae cēnās collēgit* und *lacrimam avium*
      *victor iaciēbat* stören wegen ihrer **Genitiv-Attribute**, während *saxa victor*
      *dēlēgerat*, *servī equōs urserant* und *puer audītōris tunicam portābit* trotz
      verschiedener Themen tadellos sind. **Ein Mensch kann mit fast allem umgehen** – die
      Themenachse sagt über Möglichkeit nichts, und über Stimmigkeit zu wenig, als dass
      sich eine Bevorzugung lohnte. Sie würde die Kombinationen stark verengen und die
      Sätze eintönig machen.
      **Die Genitiv-Attribute sind inzwischen repariert** – siehe „Semantik Stufe 3"; der
      Befund von damals war richtig und hat dorthin geführt.
      **Was sich damit machen LIESSE**, aber ein Feature wäre und keine Verbesserung: ein
      Modus „Sätze zum Thema Krieg".
  - Noch in der Diskussion: **Montagsmaler**. Das Hindernis ist die Wortauswahl – nur ein
    Teil des Wortschatzes ist zeichenbar. `belebt` hilft dabei NICHT: unter `belebt: "sache"`
    stehen *culīna*, *tunica* und *statua* neben *ōtium*, *labor*, *mors* und *gaudium*.
    **`feld` hilft weiter, reicht aber nicht**: `ding` und `ort` sind fast durchweg zeichenbar,
    `abstrakt` fast durchweg nicht – damit ist die Auswahl grob vorsortiert. Die Entscheidung
    „kann man das malen?" bleibt trotzdem eine eigene.

- **Caesar-Bedeutungen bekannter Wörter** – GEBAUT (Oktober 2026). Einige Wörter stehen längst
  im Pontes-Teil, heißen bei Caesar aber etwas anderes. **Ein zweiter Eintrag mit demselben
  Lemma wäre der falsche Weg** – zwei Einträge für *contendere* mit verschiedener Bedeutung
  sind genau der Fehler, den `bedeutung.js` gerade behoben hat: In einem Topf, der beide
  enthält, stünde die eine richtige Übersetzung als falsche Antwort auf die andere.
  - Deshalb trägt der vorhandene Eintrag ein Feld **`meaningAb: { lesson, meaning }`**, und
    `LudiBedeutung.fuer(eintrag, maxLektion)` wählt danach aus. Die Spiele merken sich dafür
    die höchste gewählte Stufe (`maxSelectedLesson` aus der Lektionsauswahl).
  - **Entschieden (Fachlehrer): erst ab Caesar.** Wer bis L31 wählt, lernt *contendere* als
    „behaupten" und sonst nichts – die Lektüre-Bedeutung erscheint erst ab Stufe 36.
  - **Beim VERGLEICHEN zählen beide Lesarten** (`kernSinne` vereinigt sie). Das ist die
    vorsichtige Richtung: „eilen" darf unter keiner Auswahl als falsche Antwort auf
    *contendere* danebenstehen, auch wenn gerade „behaupten" gefragt ist.
  - Betroffen ist bisher **genau ein Wort**: *contendere* (BG I 1 *contendunt* „kämpfen",
    BG I 7 *contendit* „eilt"). *fīnēs* brauchte nichts – es steht schon seit L28 mit
    „die Grenze, das Gebiet" im Wortschatz. Wer ein weiteres Wort ergänzt, trägt `meaningAb`
    nach; `test-bedeutung.js` prüft jedes Wort mit diesem Feld automatisch mit.

- **Semantik Stufe 2a: die Objektseite, grobe Achse** – GEBAUT (Oktober 2026). Stufe 1
  (Belebtheit des Subjekts) hatte die Quote unmöglicher Sätze von 41,5 % auf 0 gedrückt;
  die Objektseite war ungeprüft – `baueObjekt()` griff blind in den Topf.
  - **Die Nomenseite war schon fertig.** `belebt` steht an allen 342 Nomen. Gefehlt hat nur
    die Erwartung am Verb – deshalb kostete diese Stufe ein einziges neues Feld.
  - **`objArt`** (`"belebt" | "sache"`) am Verb, für den Akkusativ. **Fehlt es, ist beides
    recht.** Von 229 Akkusativverben verlangen **54 ein Lebewesen, 105 eine Sache, bei 70
    ist es egal**. Die Einstufung liegt als `latein-tests/objekt.json` (dort korrigieren,
    `einbau-objektart.js` schreibt sie nach `vocabulary.js`).
  - **Leitsatz bei der Einstufung: im Zweifel „egal".** Eine zu enge Regel nimmt richtige
    Sätze weg, eine fehlende lässt nur den alten Zustand bestehen – das ist die harmlosere
    Fehlerrichtung. *regere, servāre, dēfendere, tuērī, laudāre, dīligere* stehen bewusst
    auf egal: Sie gehen mit Person UND Sache.
  - **Wie weit gegengelesen** (Oktober 2026): Die **22 strittigen Einträge** – die mit einer
    Notiz in `objekt.json`, darunter *arcēre, perturbāre, sequī, obsidēre, parere, afficere* –
    hat der Fachlehrer geprüft und **unverändert bestätigt**. Die übrigen 137 sind meine
    erste Fassung und nicht einzeln abgenommen. Wer dort etwas ändert, ändert also keine
    fachliche Entscheidung, sondern eine Schätzung – anders als bei `valenz`, `subjBelebt`
    und `belebt`. Die Prüfseite dafür baut `bau-objektseite.js`.
  - **Der Dativ braucht kein Feld je Verb.** Ein lateinisches Dativobjekt ist fast immer
    eine Person (*alicuī*). Von 30 Dativverben sind es drei nicht – *studēre, interesse,
    prōvidēre* –, und die tragen `datArt`. Bei den **12 `dat+akk`-Verben greifen beide
    Regeln ineinander** und ergeben genau das Muster, das sie alle teilen: jemandem
    (Person) etwas (Sache). Das war keine Annahme – alle zwölf wurden nachgesehen.
  - **Gemessen**: Vorher verstiessen **113 von 405 Objekten (28 %)** gegen die Erwartung
    ihres Verbs, nachher 0 von 2113 über fünf Lektionsspannen. Von Hand durchgesehen waren
    vorher 14 von 32 Sätzen klar unmöglich (*equī iūdicia alunt*, *aquās canis accūsāverat*,
    *captīvus mīlitēs discēbat*), nachher 6 von 22.
  - `test-objektseite.js` prüft das am Verhalten, mit **Gegenprobe** (den Verben wird die
    Erwartung weggenommen, dann MÜSSEN Verstösse auftreten) und mit zwei Proben, die sonst
    still schiefgehen: dass der **Rückfall** nicht der Normalfall ist (`nurSachen` gibt den
    vollen Topf zurück, wenn nichts übrig bleibt – in kleinen Lektionstöpfen sähe die Regel
    dann aus, als wirke sie), und dass noch Sätze **herauskommen** (400 von 400 bis L10).

- **Semantik Stufe 2b: die Sachfelder** – GEBAUT (Oktober 2026). Was 2a nicht fing, war jeder
  Fehler INNERHALB der Sachen: *bibit urbēs*, *cēnam legunt*, *hōrās regere*, *facinora obsidēre*.
  - **Sechs Felder an den 254 Sache-Nomen** (`feld`), dazu `objFeld` an 98 wählerischen Verben.
    Die übrigen 131 Akkusativverben vertragen jedes Feld und tragen nichts.

    | Feld | Zahl | was darunter fällt |
    |---|---|---|
    | `ding` | 40 | Gegenstände, Körperteile, Himmelskörper |
    | `ort` | 53 | Siedlungen, Bauwerke, Wege **und Naturräume** (*silva, flūmen, mōns*) |
    | `text` | 14 | was aus Wörtern besteht – *carmen, epistula, lēx, verbum, tabula* |
    | `zeit` | 9 | *hōra, diēs, nox, annus* |
    | `stoff` | 7 | **nur Essbares und Trinkbares** |
    | `abstrakt` | 131 | alles Übrige |

  - **Die Felder sind danach geschnitten, was ein Verb mit der Sache anfangen kann –
    nicht nach Themen.** Deshalb stehen Naturräume unter `ort` (man betritt einen Wald wie
    eine Stadt) statt in einem eigenen Feld `natur`, das für kein Verb etwas vorhersagte.
  - **`stoff` ist bewusst eng.** Nur Essbares und Trinkbares – *aurum*, *ignis*, *cinis*
    stehen unter `ding`. Wäre `stoff` „alles Materielle", sähe *bibere* wieder fast jede
    Sache, und genau dafür gibt es das Feld. Es ist das einzige Verb, das `stoff` wirklich
    braucht; *intermittere* ist das einzige mit `zeit`.
  - **Lebewesen tragen kein Feld.** Ob eine Person als Objekt taugt, sagt `objArt` allein –
    ein Feld an ihnen wäre eine zweite Antwort auf dieselbe Frage. `objFeld` filtert deshalb
    nur unter den Sachen: *mittere* trägt `[ding, text, abstrakt]` und schickt trotzdem
    weiter Boten.
  - **DIE ENTSCHEIDUNG, AN DER ES HÄNGT: beim Feld gibt es KEINEN Rückfall.** `nurBelebte`
    und `nurSachen` geben den vollen Topf zurück, wenn nichts übrig bleibt („lieber ein
    schiefer Satz als gar keiner"). Beim Feld wäre das genau der Fehler, den es verhindern
    soll: Steht in der Lektionsauswahl nichts Trinkbares, lieferte der Rückfall wieder
    *urbēs bibere*. Stattdessen gibt `baueObjekt` `null`, und **`build()` nimmt in seiner
    Schleife über 20 Versuche einfach ein anderes Verb**. Das kostet nichts: In allen sechs
    geprüften Lektionsspannen entstehen weiterhin ~400 von 400 Sätzen.
    Das ist keine Kleinigkeit – *bibere* hat im GANZEN Wortschatz sieben mögliche Objekte,
    in einer kleinen Lektionsauswahl null. Ein leerer Feldtopf ist der Normalfall, nicht die
    Ausnahme. `test-sachfeld.js` prüft genau das an *bibere* mit einem Topf ohne Trinkbares.
  - **Gemessen**: Vorher lagen **65 von 330 Objekten (20 %)** im falschen Feld, nachher 0 von
    1800 über fünf Lektionsspannen – und das ZUSÄTZLICH zu den 28 %, die 2a abgefangen hat.
    Von Hand durchgesehen: vor 2a 14 von 32 Sätzen klar unmöglich, nach 2a 6 von 22, nach 2b
    7 von 36.
  - **Was jetzt noch falsch ist, ist LEXIKALISCH, nicht strukturell**: *incipere perīculum*
    („die Gefahr beginnen"), *solvere bellum*, *dōnāre vulnus*. Alle drei passen ins Feld –
    *incipere* will eine Tätigkeit, nicht irgendein Abstraktum. Das abzufangen hiesse, Felder
    in Unterfelder zu teilen, und dort hört der Ertrag auf: Jede weitere Stufe kostet mehr
    Einstufungsarbeit und fängt weniger. **Hier ist ein guter Punkt zum Aufhören.**
  - Die Einstufungen liegen als `latein-tests/sachfeld.json` (Nomen) und `objektfeld.json`
    (Verben); `einbau-sachfeld.js` schreibt sie nach `vocabulary.js`. Dort korrigieren, nicht
    im Wortschatz.
  - **Wie weit gegengelesen: GAR NICHT.** Anders als bei 2a, wo die 22 strittigen Einträge
    bestätigt sind, sind diese 254 Nomen- und 98 Verbeinstufungen durchweg meine erste
    Fassung. Wer hier etwas ändert, ändert eine Schätzung, keine fachliche Entscheidung.
    Die Prüfseite dafür baut `bau-objektseite.js` (drei Reiter: Objektart, Sachfeld der
    Nomen, Felder der Verben).

- **Semantik Stufe 3: das Genitiv-Attribut** – GEBAUT (Oktober 2026). Der Punkt, an dem beim
  Messen des Themenfeldes die schiefen Sätze wirklich hingen – nicht an den Themen.
  `ergaenzeAttributOderAdverbiale` zog den Genitiv aus dem ganzen Topf und hängte ihn an ein
  beliebiges Nomen: Für die Objektseite gab es `objArt` und `objFeld`, für das Attribut
  nichts. Heraus kamen *toga labōris* (die Toga der Mühe), *catella vōcis* (das Hündchen der
  Stimme), *servus pecūniārum* (der Sklave der Gelder).
  - **Es ist kein Randfall: Die HÄLFTE aller Sätze trägt ein Genitiv-Attribut** (gemessen
    49,9 %), und 21,3 % davon waren ein abstrakter Genitiv an einem greifbaren Bezugswort.
  - **DIE REGEL IST DIE DES LEHRBUCHS, nicht erfunden.** Ein Genitiv-Attribut sagt, WEM
    etwas gehört oder WOVON etwas ein Teil ist – also gilt genau dreierlei:
    1. *possessivus*: Der Genitiv ist ein **Lebewesen**. Das ist der Fall, den Pontes in L6
       einführt, und er passt zu jedem Bezugswort (*catella agitātōris*, *ōtium magistrī*).
    2. *subiectivus/obiectivus*: Das **Bezugswort ist abstrakt**, dann darf der Genitiv alles
       sein (*amor patriae*, *timor perīculī*, *fīnis bellī*).
    3. **Teil eines Ganzen**: beide greifbar, Ding oder Ort (*porta urbis*, *mūrus oppidī*).
  - **ES BRAUCHT DAFÜR KEIN NEUES FELD.** `belebt` steht an allen 342 Nomen, `feld` an allen
    254 Sachen – nachgezählt, nicht angenommen. Und die Frage „wem kann etwas gehören?" ist
    genau die, die `belebt` beantwortet. Anders als beim Quartett, wo die thematische Achse
    wirklich eine zweite war, liegt hier alles schon da.
  - **AN DER REIHENFOLGE HÄNGT, DASS DIE REGEL NICHTS KOSTET.** Erst das Bezugswort wählen,
    dann einen Genitiv, der dazu passt: So tragen weiterhin **49,6 %** der Sätze ein
    Attribut, obwohl die Regel mehr als die Hälfte aller früher möglichen Paarungen
    verwirft. Umgekehrt – erst den Genitiv ziehen, dann ein Bezugswort dazu suchen – sind es
    nur **33,8 %**, denn zu einem abstrakten Genitiv passt nur ein abstraktes Bezugswort, und
    das steht selten im Satz. Gemessen in `probe-genitiv-reihenfolge.js`.
  - **Mehrere Bezugswörter durchzuprobieren bringt dagegen NICHTS** (49,6 gegen 49,4 %) –
    der erste passt fast immer, weil Personen zu jedem Bezugswort gehen. Die Schleife stand
    kurz da und ist wieder weg: **Die Gegenprobe fand den Unterschied nicht, weil es keinen
    gibt.** Ungeprüft bleiben kann so eine Zeile nicht, und zu prüfen gibt es an ihr nichts.
  - **Gemessen**: abstrakter Genitiv an greifbarem Bezugswort vorher **212 von 997 (21,3 %)**,
    nachher **0 von 999**. Die Häufigkeit des Attributs bleibt bei 50 %.
  - **Was das verschiebt, und das muss man wissen:** Der Anteil der PERSONEN unter den
    Genitiven steigt von 30 % auf 76 %. Das ist fachlich richtig – ein lateinisches
    Genitiv-Attribut ist überwiegend ein Possessivus –, macht die Sätze aber gleichförmiger.
  - **Was jetzt noch schief ist, ist LEXIKALISCH, nicht strukturell**, und zwar innerhalb von
    Regel 2 (abstraktes Bezugswort, 8,7 % aller Attribute): *timor perīculī* und *timor*
    *verbōrum* sind tadellos, *mors togae* und *dolus saxī* nicht – und der Unterschied liegt
    am einzelnen Wort, nicht an seinem Feld. Hier ist derselbe gute Punkt zum Aufhören wie
    bei Stufe 2b.
  - `test-genitiv.js` prüft am Verhalten, mit drei Proben, die sonst still schiefgehen:
    kein Verstoß, die **Häufigkeit bleibt** (sonst hätte die Regel das Satzglied heimlich
    abgeschafft, das Via Rōmāna abfragt), und **alle drei Muster kommen vor** (sonst wäre sie
    auf „nur noch Personen" zusammengefallen – die Sätze wären korrekt, aber eintönig, und
    das fiele erst im Unterricht auf). `gegenprobe-genitiv.js` baut sieben Schäden ein.

- **Satzwertige Konstruktionen: die ENGINE-Seite ist gebaut** (Oktober 2026), die Modi in
  `Arcus.html` stehen noch aus.
  - **`VerbEngine.getPPPForm(verb, kasus, numerus, genus)`** liefert eine einzelne PPP-Form.
    `getGerundivumDeclension` ließ sich NICHT nachnutzen, anders als hier vermutet: Es gibt
    Anzeigestrings wie *amandus/a/um* zurück – gut für eine Paradigmentabelle, unbrauchbar
    für einen Satz. Gebraucht wird genau eine Form, kongruent zum Bezugswort.
  - **Ein PPP ist PASSIV, also braucht es ein Akkusativobjekt.** `isPPPApplicable` prüft die
    `valenz`: *venīre* hat zwar ein `ppp` im Wortschatz (*ventum*, ein unpersönliches
    Supinum), aber *ventus puer* gibt es nicht. Gemessen bilden **210 von 270** Verben mit
    `ppp` ein attributives Partizip; ausgeschlossen sind u. a. *clāmāre, currere,*
    *respondēre, placēre*. Dieselbe Überlegung wie bei `kannPersoenlichesPassiv()` in
    `formen.js` – nur dass die Engine ihre eigene Prüfung braucht, weil `formen.js` auf ihr
    aufbaut und nicht umgekehrt.
  - **`SentenceEngine.buildParticipium({ variante, art })`** baut beides. `variante` ist
    `pc` oder `ablabs`, `art` ist `ppp` oder `ppa`; beides lässt sich offen lassen und wird
    dann im Rahmen der Lektionsspanne ausgewürfelt.
    **Der Unterschied steckt allein im `head`**: Beim PC zeigt das Partizip auf ein Token
    mit einer Hauptsatz-Rolle (`sub`), beim Abl. abs. auf ein Token der eigenen Rolle
    `ablAbsSub`, das zu keinem Satzglied gehört. Genau daran unterscheidet ein Spiel die
    beiden – mehr braucht es nicht.
  - **Gating, gegen die Lehrgangstabelle geprüft:** bis L17 gar nichts, L18–19 nur PPP im
    PC, ab L20 das PPA dazu, ab L22 der Abl. abs. `PC_PPA_LESSON` wird aus
    `VerbEngine.PPA_LESSON` **abgeleitet** – die Zahl steht nicht zweimal da.
  - **DER FEHLER, IN DEN ICH SELBST GELAUFEN BIN:** `bezugPasst` prüfte die Semantik erst
    über `objektPool([nomen], 'akk', verb)`. Der hat aber einen **Rückfall** auf den vollen
    Topf, wenn nichts übrig bleibt – und bei einem Topf aus EINEM Nomen feuert der immer.
    Heraus kamen *puella condita* („das gegründete Mädchen") und *sacerdōs cōnstrūctus*.
    Genau dieser Rückfall steht weiter oben als Fallstrick, und `test-objektseite.js` prüft
    eigens, dass er nicht der Normalfall ist. Jetzt werden `objArt` und `objFeld` direkt
    gefragt.
  - **Deponentien erst ab L31**: Ihr Partizip hat passive Form und aktive Bedeutung
    (*profectus* = „aufgebrochen"). **Die Sperre lässt sich heute nicht zum Feuern bringen** –
    im Wortschatz steht kein Deponens vor L31 (alle 20 ab L31). Das steht so im Test, damit
    niemand den grünen Haken für mehr hält, als er ist.
  - `test-partizip.js` prüft all das am Verhalten; `gegenprobe-partizip.js` baut fünf
    Defekte ein und findet alle. **Zwei davon waren erst nach einer Korrektur zu finden:**
    Die PPA-Sperre ist DOPPELT gesichert (Variantenliste und `partizipVerbTauglich`), eine
    davon zu brechen ändert nichts – die Gegenprobe muss beide brechen. Eine Gegenprobe, die
    nur eine von zwei Sicherungen löst, beweist nichts.
  - **Die Modi in `Arcus.html` sind gebaut** – siehe dort. Drei neue Achievement-Kategorien
    dafür in `progress.js`: *Partizip*, *Bezugswort*, *Partizipialkonstruktion*.
- **Wer eine Achievement-Kategorie ergänzt, trägt sie in `CATEGORY_META` ein** – sonst
  erscheint sie auf der Trophäenseite mit dem Ersatznamen, also ohne Symbol und ohne
  Erklärung. Und wer ein Spiel löscht, trägt seine Kategorien in
  `STILLGELEGTE_KATEGORIEN` ein (siehe Quaternio oben): Der gespeicherte Wert bleibt,
  die Trophäe verschwindet.
- Achievement-Kategorie-Tracking (`recordCategoryAttempt`) ruft inzwischen jedes Spiel auf, das
  eine sinnvolle Kategorie hat – seit September 2026 auch IssaJump. Ohne bleibt nur Quiz.html
  (Kulturwissen, kein Wortschatz).

- **SIEBEN STUFEN statt vier** (November 2026, von den Schüler:innen gewünscht: viele standen
  auf mehreren Trophäen schon auf Diamant und hatten nichts mehr vor sich).
  **Bronze → Silber → Gold → Diamant → Lorbeer → Purpur → Triumphus.** Die ersten vier
  bleiben Materialien, die drei neuen sind römische Ehren, und zwar in der Reihenfolge, in
  der Rom sie vergab: der Lorbeerkranz für einen Sieg, die purpurne *toga picta*, die nur
  der Triumphator trug, und zuletzt der Triumphzug selbst. Ab Diamant geht es also nicht
  mehr um Material, sondern um Ehre – das lässt sich einer Klasse in einem Satz erklären.
  - **DIE REGEL: JEDE LEITER IST SO LANG, WIE DIE SACHE SIE TRÄGT.** Sieben Stufen gibt es
    nur, wo die Zahl nach oben offen ist. Unter einer Decke hört die Leiter früher auf, und
    ihre oberste Stufe heißt dann eben Diamant oder Lorbeer; die Trophäenseite schreibt
    „Höchststufe" dazu, sonst sucht jemand ewig nach einer Stufe, die es dort nicht gibt.

    | Trophäe | vorher | jetzt | Stufen | Decke |
    |---|---|---|---|---|
    | Serien-Meister | 5/10/20/50 | 5/10/20/35/50/75/**100** | 7 | – |
    | Fleißiges Bienchen | 100/500/1000/2500 | 100/300/700/1500/2500/4000/**6000** | 7 | – |
    | Beständigkeit | 3/7/14/30 | 2/5/10/20/40/70/**100** | 7 | – |
    | Himmelsstürmerin | 200/500/1000/2000 | 150/350/700/1200/2000/3000/**4000** | 7 | – |
    | ~40 Kategorien | 10/25/50/100 | 5/15/30/60/110/200/**350** | 7 | – |
    | Vokabel-Meisterschaft | 50/200/500/900 | 25/100/250/500/700/**900** | 6 | 998 Wörter |
    | Archivmeister | 15/30/45/**60** | 10/20/30/40/**50** | 5 | 56 Rollen |
    | Tabellenfest | 10/20/32/**45** | 8/15/24/32/**40** | 5 | 45 Rollen |
    | Doppelblick | 4/10/16/**24** | 3/6/10/13/**16** | 5 | 18 Formen |

  - **DREI HÖCHSTSTUFEN WAREN GAR NICHT ERREICHBAR**, und das ist beim Nachrechnen für die
    neuen Stufen herausgekommen, nicht im Unterricht: Mit Scrīniums heutigen Taktzahlen
    (7000 → 1100 ms, Faktor 0,96, sechs Plätze) kommt die schnellste gerechnete Spielerin –
    1,5 Sekunden je Rolle – auf **56 Rollen**. Archivmeisters Diamant stand bei 60, lag also
    DARÜBER; Doppelblicks 24 hätten rund 75 Rollen gebraucht; Tabellenfests 45 lagen exakt
    AUF der Decke. **Die Erweiterung und die Reparatur sind hier dieselbe Änderung.**
    Eine Stufe, die man nicht erreichen kann, sieht aus wie eine, die man noch nicht erreicht
    hat – deshalb fällt so etwas nie von selbst auf.
  - **DIE UNTEREN SPROSSEN SIND NACH UNTEN GERÜCKT, NIE NACH OBEN.** Wer heute Diamant hat,
    darf durch das Update keine Stufe verlieren – ein Abstieg wäre das Gegenteil dessen, was
    gewünscht war, und würde nicht gemeldet, weil er wie ein eigener Irrtum aussieht.
    `test-achievements.js` prüft das als Invariante gegen den alten Stand, Zeichen für
    Zeichen: Für jede Trophäe und jeden Wert muss die neue Stufe mindestens so hoch sein wie
    die alte. Nebenwirkung, die man kennen muss: Beim ersten Spielen nach dem Update steigen
    viele gleichzeitig auf – das ist gewollt und sieht wie ein Feuerwerk aus.
  - **Vier neue Trophäen**, alle an genau EINER neuen Zählstelle:
    *Weitgereist* 🧭 (verschiedene Spiele, heute 1/3/5/7/8/9/10) und *Hartnäckig* 🔁 (in der
    Wiederholung nachgearbeitete Vokabeln, 10/25/50/100/200/350/600). **Zwei davon sind
    wieder gelöscht**, beide im November 2026 mit dem Format, das sie fütterte:
    *Kartensammler* 🃏 (abgelegte Quartette) mit Quaternio und *Stammgast* ⏱️
    (abgeschlossene Vokabelzeiten) mit der Vokabelzeit – siehe die Liste der entfernten
    Dateien. **Von vier neuen Trophäen haben zwei ein Jahr nicht überlebt**, und das ist
    der Preis dafür, eine Trophäe an genau EIN Format zu hängen.
    - `recordCount(name, delta)` summiert auf – anders als `recordBest` (nur das Beste) und
      `recordVocabAttempt` (ein einzelnes Wort). **Der Name IST die Trophäen-Kennung**, es
      gibt also keine zweite Tabelle wie `BEST_ACHIEVEMENTS`, die abdriften könnte.
    - Die Zählstellen stehen dort, wo die Sache EINMAL vorkommt – heute ist das nur noch
      `nacharbeit.js` (jede Wiederholungsrunde endet dort, nicht in den zwölf Spielen;
      bis Dezember 2026 war es `review.js`); die
      beiden anderen, `Lernzeit.html` und `Quartett.html`, sind mit ihren Trophäen
      gegangen. `test-achievements.js` prüft, dass jede Marke ihre Stelle hat –
      eine Trophäe, die niemand füttert, bliebe für immer auf null.
    - **Weitgereist kostet gar keine Zählstelle**: Welche Spiele jemand gespielt hat, steht
      längst in `games`. Gezählt wird über `SPIEL_GRUPPEN`, weil Pronomina! seine vier Modi
      unter vier Kennungen speichert, aber EIN Spiel ist; wer stumpf die Schlüssel zählte,
      käme mit vier Pronomina-Runden auf vier Spiele. Der Test hält die Liste gegen die
      Kennungen, die die Spiele wirklich speichern – in beide Richtungen.
  - **„X von Y Stufen" kommt aus EINER Quelle** (`getTierSummary()`). Vorher rechneten das
    Hauptmenü und die Trophäenseite jeweils `overview.length * 4` – dieselbe feste Vier an
    zwei Stellen, und bei verschieden langen Leitern beide falsch.
  - **DIE STUFENFARBEN SIND SCHRIFTFARBEN – und waren unlesbar.** Beim Messen für die drei
    neuen kam heraus: Auf dem Kartengrund (`--putz`) lagen Bronze bei **2,63**, Silber 1,37,
    Gold 1,46 und Diamant **1,13**; nötig sind 4,5. „Diamant erreicht!" stand also praktisch
    unsichtbar da – ausgerechnet die Zeile, die die Belohnung ausspricht. Das Metall ist
    geblieben, nur dunkler: 5,30 / 4,96 / 5,03 / 4,97. Die drei neuen: Lorbeer 4,82,
    Purpur 10,19, Triumphus 5,84.
  - **Die drei neuen Stufen haben noch KEIN eigenes Abzeichenbild.** Die vier vorhandenen
    sind eigenständige Zeichnungen (300×300, je rund 52 KB), kein umgefärbtes Motiv – sie
    lassen sich also nicht nachbauen. Bis die Bilder da sind, trägt die Karte das
    Diamant-Abzeichen mit einem farbigen **Ring** in der Stufenfarbe; die Stufe steht
    ohnehin im Klartext daneben. Wer die Bilder ergänzt, trägt sie in `STUFEN` in
    `Achievements.html` ein – eine Zeile je Stufe.
  - **Dabei gefundener Nebenschaden, jetzt behoben:** Das **Gladiatoren-Duell** trug im
    Hauptmenü ein Fortschrittsband, ruft aber nie `saveGameResult()` – dort stand dauerhaft
    „Noch nicht gespielt". Das Band ist weg, wie bei allen Spielen zu zweit: Das Duell zählt
    zwei Spielerleben, keine richtigen Antworten, und hat gar keine Lernquote, die dort
    stehen könnte. **Die damals offene Frage – bedient das Duell den Vokabelkasten? – ist
    im November 2026 entschieden; siehe den eigenen Abschnitt weiter unten.**
  - **Zwei Testfehler, beide von `gegenprobe-achievements.js` aufgedeckt:** Die Gegenprobe
    erwartete drei Höchststufen über der Decke – es sind zwei, die dritte liegt exakt
    darauf, und das ist nicht dasselbe. Und die Quelltextprobe suchte nach
    `overview.length * 4`, übersah damit aber `getAchievementOverview().length * 4` –
    denselben Fehler mit anderem Namen.

- **DIE EHRENTITEL** (November 2026, auf Vorschlag des Fachlehrers): eine zweite ART von
  Auszeichnung neben den Leitern. Ein Titel wird nicht für eine Menge vergeben, sondern für
  den **Besitz MEHRERER Trophäen** – er krönt die Sammlung, statt sie zu verlängern. In Rom
  war das genauso: *pater patriae* war kein Orden für eine Tat, sondern für eine Laufbahn.

  | Titel | in Rom | Bedingung |
  |---|---|---|
  | **Corōna cīvica** 🌿 | Bürgerkrone, für die Rettung eines Mitbürgers | 15 Trophäen auf Silber |
  | **Prīmus pīlus** 🎖️ | erster Centurio: der höchste Rang für einen einfachen Soldaten | 20 auf Gold |
  | **Corōna mūrālis** 🧱 | für den Ersten auf der feindlichen Mauer | 5 auf Lorbeer |
  | **Imperātor** 🦅 | vom eigenen Heer nach einem Sieg ausgerufen | 3 auf Purpur |
  | **Pater patriae** 🏛️ | Cicero, Augustus – die Krone einer Laufbahn | 3 Triumphe **und** 30 auf Gold |

  - **SIE KOSTEN KEINE EINZIGE NEUE ZÄHLSTELLE.** Alles, was ein Titel wissen muss, steht
    schon in der Trophäenübersicht. Der erste Entwurf wollte Titel für einzelne TATEN
    vergeben (eine fehlerfreie Kastell-Runde, eine Vokabelzeit ohne Fehler) – das hätte
    Zählstellen in vier Spielen gebraucht. Der Zuschnitt des Fachlehrers ist der billigere
    UND der römischere.
  - **Sie sind KEINE Trophäen mit Ein-Stufen-Leiter.** Dann zählte jeder Titel in „X von Y
    Stufen freigeschaltet" mit und verwässerte genau die Zahl, die er krönen soll.
    `getAchievementOverview()` liefert deshalb weiter nur Leiter-Trophäen, die Titel kommen
    aus `getEhrentitel()`, und `test-achievements.js` prüft, dass sie dort nicht auftauchen.
  - **DIE BEDINGUNG HEISST IMMER „MINDESTENS N", NIE „ALLE".** Die Zahl der Trophäen ist
    nämlich nicht fest: Eine Kategorie erscheint erst, wenn man sie gespielt hat (12 feste
    plus bis zu 40 Kategorien). „Alle Trophäen auf Silber" würde deshalb **das Erkunden
    bestrafen** – wer nur Circus spielt, hat drei Kategorien und schafft es leicht; wer
    alles spielt, hat dreißig und schafft es nie. Genau verkehrt herum.
  - **Bronze taugt nicht als Bedingung.** Jede Trophäe, die man überhaupt berührt, steht
    sofort darauf – das wäre eine verkappte Breiten-Zählung, und die gibt es mit
    *Weitgereist* schon. Der Test prüft das.
  - **DIE SCHWELLEN SIND GEMESSEN** (`probe-titel.js`: echtes `progress.js`, simuliertes
    Spielverhalten, zwei Trefferquoten). So wächst eine Sammlung:

    | Trefferquote 80 % | Trophäen | ≥Silber | ≥Gold | ≥Diamant | ≥Lorbeer | ≥Purpur | Triumphus |
    |---|---|---|---|---|---|---|---|
    | ein halbes Jahr | 26 | 25 | 9 | 7 | 4 | 3 | 1 |
    | ein Schuljahr | 37 | 36 | 30 | 10 | 9 | 5 | 3 |
    | zwei Jahre | 40 | 39 | 39 | 32 | 15 | 9 | 7 |

    Bei 60 % Trefferquote sind es nach einem Jahr 13 statt 30 auf Gold. Daraus die
    Schwellen: Die *Corōna cīvica* fällt im ersten Halbjahr auch für Schwächere, der
    *Pater patriae* erst im zweiten Jahr und für niemanden früher.

    **NEU GEMESSEN im November 2026**, nachdem *Stammgast* mit der Vokabelzeit gegangen
    ist: Eine Trophäe weniger heißt an jeder Stufe eine weniger, und die Zahlen oben lagen
    vorher um eins bis drei höher (28/39/43 Trophäen). **Keine Schwelle wird dadurch
    unerreichbar** – nachgerechnet liegt jede weiterhin unter dem, was eine Sammlung zur
    gleichen Zeit hergibt, und `test-achievements.js` prüft genau das. Dass die Spalte
    ≥Silber dazugekommen ist, hat denselben Grund: An ihr hängt die *Corōna cīvica*, und
    sie stand in der Tabelle nie drin. **Wer eine Trophäe hinzufügt oder löscht, rechnet
    hier nach** – sonst verschiebt sich eine Titel-Schwelle still mit, und eine Schwelle,
    die man nicht erreichen kann, sieht aus wie eine, die man noch nicht erreicht hat.
  - **Ein beabsichtigter Nebeneffekt: Die Titel verlangen BREITE.** Wer nur ein Spiel
    spielt, hat höchstens fünfzehn Trophäen und erreicht „20 auf Gold" nie – egal wie gut
    er ist.
  - Gezeigt werden sie in einem eigenen Abschnitt **ganz oben** auf der Trophäenseite, mit
    Fortschritt: „0 von 3 Trophäen auf Triumphus · ✓ 30 von 30 auf Gold". Ein Titel ohne
    sichtbaren Weg dorthin ist nur eine Ente – und bei *Pater patriae* mit seinen ZWEI
    Bedingungen wäre nicht zu erraten, woran es hakt. Ein noch nicht verliehener Titel wird
    **nicht ausgegraut** wie eine gesperrte Trophäe: Er ist kein verpasster Erfolg, sondern
    ein Ziel.
  - `_titelPruefen()` läuft **NACH** `_save()` in `recordVocabAttempt`, nicht mittendrin:
    Die Titel rechnen über `getAchievementOverview()`, und das liest frisch aus dem
    Speicher – mittendrin sähen sie den Stand von vor dieser Antwort, und der Titel käme
    eine Frage zu spät.
  - **Ein Fehler in der Gegenprobe, der leicht wiederkommt:** Ihre Anker stehen mit `\n`,
    `index.html` hat im Arbeitsbaum aber CRLF – ein mehrzeiliger Anker passt dann nicht,
    und sie meldet „Stelle nicht gefunden", also ein VERPASST, wo nichts verpasst wurde.
    Sie bringt den Anker jetzt auf die Zeilenenden der Datei, bevor sie sucht.

- **NAME UND TITEL** (November 2026, von den Schüler:innen gewünscht: „eine Möglichkeit,
  einen der Titel für sich auswählen zu können", verbunden mit einem Namen). Beides steht
  im Hauptmenü unter der Bronzetafel („Salvē, Cornelia · 📖 Discipula") und oben auf der
  Trophäenseite, wo auch gewählt wird. Gespeichert unter `profil` im `localStorage`.
  - **`profil` liegt NEBEN `achievements`, nicht darin.** Es ist kein Erfolg, sondern wie
    man angesprochen werden möchte – und `resetProgress()` soll den Namen nicht mitnehmen,
    wenn jemand seinen Fortschritt löscht.
  - **ZWEI ANFANGSTITEL, von Tag eins an: *Discipulus* und *Discipula*.** Die Corōna
    cīvica verlangt 15 Trophäen auf Silber – im ersten Halbjahr hat die niemand, und eine
    leere Auswahlliste ist genau das, was an ausgegrauten Trophäen kritisiert wurde.
  - **Zur Wahl stehen nur VERLIEHENE Ehrentitel.** Ein Titel, den man sich einfach nehmen
    kann, ist keiner. `setTitel()` fällt bei einem unverdienten oder unbekannten Namen
    still auf den ersten Anfangstitel zurück – sonst stünde nach einer Änderung an den
    Bedingungen ein Titel im Hauptmenü, den es nicht mehr gibt.
  - **WEIBLICHE FORMEN, SOWEIT SIE BELEGT SIND** (Entscheidung des Fachlehrers,
    November 2026). Solange die Titel nur Trophäennamen waren, stellte sich die Frage
    nicht; wer einen als EIGENEN Titel trägt, ist eine bestimmte Person.
    **Nachgeschlagen, nicht aus dem Gedächtnis geschrieben** – das Ergebnis fiel knapper
    aus als erwartet:

    | Titel | Form | Befund |
    |---|---|---|
    | **Pater patriae** | **Māter patriae** | belegt: Tacitus, *ann.* 1,14 |
    | **Imperātor** | **Imperātrīx** | **dünn belegt** – Georges nennt Cicero und Plinius, siehe unten |
    | Prīmus pīlus | – | Rang ohne weibliche Form |
    | Corōna cīvica / mūrālis | – | Gegenstände, keine Personenbezeichnungen |
    | Discipulus | Discipula | beide selbstverständlich |

    - **Der Beleg steht im Erklärtext der Karte**, und zwar der interessante Teil:
      Tacitus berichtet, der Senat habe Livia so ehren WOLLEN – „aliī parentem, aliī
      mātrem patriae appellandam … cēnsēbant" –, **Tiberius hat es abgelehnt**. Der Titel
      wurde also vorgeschlagen, nicht verliehen. Gekürzt wird mit Auslassungszeichen,
      nicht stillschweigend.
    - **`Imperātrīx` ist DÜNN BELEGT – und wie dieser Eintrag zustande kam, ist selbst
      die Lehre.** Was ich prüfen konnte, ergab nichts: Im Volltext von Plautus' *Casina*
      kommt das Wort nicht vor (geprüft), Wiktionary nennt für die lateinische Bedeutung
      „empress" keinen antiken Autor, Lewis & Short und Logeion waren nicht erreichbar
      (403 bzw. eine Seite, die ihren Artikel per JavaScript nachlädt). Daraufhin stand
      hier **„nicht belegbar"** – und das war falsch. **Der Fachlehrer hat in den GEORGES
      geschaut: eine Stelle bei Cicero, eine bei Plinius.**
      **Die Lehre: „ich habe nichts gefunden" ist nicht „es gibt nichts".** Vier
      Nachschlagewerke, von denen zwei blockten und eines nur online existiert, sind kein
      Befund – ein Handwörterbuch im Regal schlägt sie alle. Wer hier recherchiert und
      leer ausgeht, schreibt das als *offen* hin, nicht als *negativ*. Genau so war es
      beim ersten Mal auch formuliert („die Frage ist offen, nicht geklärt"), nur die
      Tabelle daneben sagte „nicht belegbar" – **zwei Stellen, zwei Schärfegrade, und die
      schärfere war die falsche.**
      Drei Einschränkungen bleiben, zwei davon vom Fachlehrer selbst:
      1. **„Zu wenig, um *Imperātrīx* als klassisch zu bezeichnen, aber immerhin."**
         Zwei vereinzelte Stellen machen kein gängiges Wort.
      2. **Der Kontext ist ungeprüft.** Gebraucht Cicero das Wort übertragen – von einer
         Sache, die beherrscht, nicht von einer Frau –, dann stützt die Stelle unsere
         Verwendung gar nicht. Das ist die offene Frage, nicht mehr die nach dem Beleg.
      3. **Die genauen Stellenangaben stehen hier nicht**, weil ich sie nicht gelesen
         habe: zeno.org (Georges) war zweimal nicht erreichbar, die Ersatzseite lieferte
         ein anderes Lemma. Eine abgeschriebene Stelle, die ich nicht gesehen habe, wäre
         schlimmer als keine. Wer den Artikel öffnet, trägt Werk und Buchzahl hier und in
         `progress.js` nach.
      **Die Entscheidung fiel VOR dem Blick in den Georges** („diese philologische
      Ungenauigkeit können wir uns leisten") und aus didaktischem Grund: Für eine
      Schülerin ist ein männlicher Titel das größere Problem als eine unsichere
      Wortgeschichte. Der Georges hat sie nachträglich besser abgestützt, nicht ersetzt.
      **Auf der Karte steht von alledem nichts:** Der Erklärtext sagt, was der Titel in
      Rom war, und das ist für beide Formen dasselbe und richtig.
    - **Deshalb steht im Test eine LISTE und keine Regel.** Solange „soweit belegt" galt,
      war die Probe mechanisch; jetzt ist jede Form eine eigene Entscheidung. Wer eine
      dritte ergänzt, bekommt Rot – nicht weil sie falsch wäre, sondern weil jemand sie
      entschieden haben muss. Dann kommt sie in `ERWARTETE_FORMEN` und hierher.
      Die Gegenprobe musste dabei mitziehen: Ihr Fall „eine unbelegte Form kommt dazu"
      baute genau *Imperātrīx* ein – seit der Fachlehrer sie aufgenommen hat, wäre das
      kein Schaden mehr, sondern der echte Stand. **Eine Gegenprobe, die den Normalfall
      beschädigt, prüft nichts.** Sie nimmt jetzt `Prīma pīla`.
    - **Bei `Prīmus pīlus` gibt es keine Form.** Das ist ein Rang; `prīma pīla` hieße
      etwas anderes – `pīlus` ist der Rang, `pīla` der Ball.
    - **Ein Titel mit `titelW` steht in BEIDEN Formen zur Wahl**, einer ohne nur in einer.
      Die Karte zeigt beide („Pater patriae / Māter patriae"), auch bevor der Titel
      verliehen ist: Wer ihn noch nicht hat, soll trotzdem sehen, dass es ihn in seiner
      Form gibt.
    - **Die Kennungen bleiben, was sie waren** (`discipulus`/`discipula`), obwohl die
      beiden Anfangstitel jetzt EIN Eintrag mit zwei Formen sind. Eine generierte Kennung
      wie `discipulus-w` hätte jedem, der schon gewählt hat, still seine Wahl genommen.
      `gegenprobe-profil.js` baut genau das als Schaden ein.
  - **DER NAME WIRD NIE ALS HTML EINGESETZT**, auf keiner der beiden Seiten. Er kommt aus
    einem Eingabefeld und geht über `textContent` auf den Schirm – sonst schriebe sich
    jemand ein `<img onerror=…>` als Namen, und auf einem geteilten iPad liefe das beim
    Nächsten. `test-profil.js` prüft das am Verhalten (gibt es ein echtes `<img>`?), nicht
    am Quelltext: Eine Suche nach `textContent` bliebe auch grün, wenn daneben ein
    `innerHTML` steht.
  - **DER FEHLER, DER DABEI PASSIERT IST, UND WARUM ER SO TEUER WAR:** Die Wache im
    Hauptmenü hieß `if (!window.LudiProgress || …) return;`. **`progress.js` deklariert
    ein top-level `const` – so ein Binding liegt im globalen LEXIKALISCHEN Bereich und
    NICHT auf `window`.** `window.LudiProgress` ist also immer `undefined`, die Wache
    schlug immer zu, und die Zeile blieb stumm leer: kein Absturz, keine Meldung, kein
    roter Banner – nur nichts. Der Block direkt darunter macht es seit jeher richtig
    (`typeof LudiProgress !== 'undefined'`). **Die Falle steht im Projektbuch schon
    beschrieben – für das Laden im TEST.** Sie gilt genauso im Seitenskript, und dort hat
    sie mich erwischt. `gegenprobe-profil.js` baut sie als Fall 1 wieder ein.
  - Zwei weitere Befunde der Gegenprobe, beide am Test selbst: Die `<img>`-Probe musste
    VOR die Probe „kommt der Name überhaupt an?" – wird der Name als HTML eingesetzt, ist
    er aus dem `textContent` verschwunden, und die zweite Probe meldete dann das Falsche.
    Und `getTitel()` gab `undefined` zurück, wenn `ANFANGSTITEL` leer wäre; die
    Trophäenseite starb daran beim Laden, statt sauber nichts anzuzeigen. Jetzt gibt es
    einen harten Rückfall.
  - **Der Speicherschlüssel steht im Test nicht noch einmal**, sondern wird aus
    `progress.js` gelesen. Geraten hatte ich ihn zuerst (`ludiRomaniProgress` statt
    `ludiRomani_progress_v1`) – die Probe meldete daraufhin, die Seite setze den Namen
    nicht ein, und der Fehler lag im Test.

- **DAS DUELL VERBUCHT NICHTS MEHR** (November 2026, Entscheidung des Fachlehrers). Es
  bediente den Vokabelkasten und die Kategorie-Zähler – als einziges Spiel zu zweit.
  Memoria und das Bingo binden `progress.js` gar nicht erst ein.
  - **DER GRUND IST DER WETTLAUF, nicht das geteilte Gerät.** `lockAllButtons(true)` steht
    in der ersten Zeile von `playerClick`, aufgemacht wird erst wieder in `showQuestion()`.
    Je Frage antwortet also **genau eine** der beiden Personen – die schnellere –, und die
    andere kommt gar nicht zu Wort. Ein Duell läuft über **5 bis 9 Fragen** (fünf Herzen,
    jede Frage kostet genau eines), das waren 5 bis 9 Einträge in den EINEN Kasten des
    Geräts, **alle von der schnelleren Person**.
    Wer schnell und gut ist, schob damit Wörter auf **Grün** – im Kasten der langsameren
    Person, also genau die Wörter, die die bräuchte. Und ihr eigenes Nichtwissen wurde
    **nie** verbucht, weil sie nicht geklickt hat. Die Fehlerrichtung ist die unangenehme:
    Der Kasten hört auf zu zeigen, was fehlt – das ist die eine Aufgabe, die er hat.
  - **WARUM BOMBA TROTZDEM SCHREIBEN DARF**, obwohl das Gerät auch dort im Kreis geht:
    Jede Person beantwortet ihre **eigene** Karte. Der Kasten bekommt eine Mischung der
    Gruppe, aber niemandes falsche Antwort tritt **an die Stelle** einer richtigen. Im
    Duell ist genau das der Normalfall. **Das Duell ist der Sonderfall, nicht Bomba.**
  - **Die Kategorie-Zähler sind mitgegangen**, obwohl sie nur Fleiß messen und auf dem
    Gerät wirklich zwei Leute gearbeitet haben. Die Regel heißt jetzt ohne Abstufung: Ein
    Spiel ohne einzelne Besitzerin verbucht nichts. „Halb verbuchen" hieße, nicht mehr
    sagen zu können, welche Hälfte. Mit den Zählern ist auch die Einbindung von
    `achievementToast.js` gegangen – das Duell kann gar keine Trophäe mehr freischalten,
    und eine Einbindung, die niemand benutzt, sieht aus als wäre die Sache geregelt.
  - **ES ZÄHLT TROTZDEM FÜR *WEITGEREIST*** (zweite Entscheidung, gleicher Anlass). Die
    Trophäe misst **Breite, nicht Können** – wer ein Duell gespielt hat, war in diesem
    Spiel. Dafür gibt es **`LudiProgress.markiereGespielt(gameId)`**: ein Vermerk, DASS
    gespielt wurde, gerufen in `endMatch()`.
    - **Zwei Unterschiede zu `saveGameResult()`, beide mit Absicht.** Es baut den Eintrag
      **nicht neu**, sondern ergänzt ihn – die Warnung dort ist teuer bezahlt (Issas Höhe
      aus `recordBest()` ging verloren), und eine zweite Funktion an derselben Stelle ist
      genau der Ort, an dem das wiederkommt. Und **`maxScore` bleibt `null`**: Das ist im
      Projekt das Zeichen „keine Lernquote", und `index.html` liest es schon so. Ein Spiel
      ohne richtige Antworten hat keine Quote, die irgendwo stehen könnte – das
      Fortschrittsband der Karte bleibt deshalb weg.
    - **Die Leiter von *Weitgereist* bleibt unverändert** (`[1, 3, 5, 7, 8, 9, 10]`), jetzt
      bei **zwölf** Gruppen. Eine zwölfte Gruppe macht jede Schwelle **leichter**, niemand
      verliert eine Stufe. Sie anzuheben wäre gegen die Projektregel „nach unten rücken,
      nie nach oben" – wer heute genau zehn Gruppen hat, verlöre sonst den Triumph.
      Die Höchststufe ist damit mit zehn von zwölf Spielen zu holen.
  - **EIN LECK BLEIBT, UND ZWAR BEWUSST: die Trophäe *Hartnäckig*.** `nacharbeit.js`
    meldet sie (bis Dezember 2026 tat es `review.js` in `beenden()`) – an der einen
    Stelle, an der jede Wiederholungsrunde endet, und
    **spielblind**, was das tragende Prinzip des Moduls ist. Das Duell behält seine
    Wiederholungsrunde, füttert also weiter diese eine Trophäe.
    Entscheidung des Fachlehrers: **so lassen.** Die Sache ist vertretbar – *Hartnäckig*
    zählt nachgearbeitete Wörter, und nachgearbeitet haben die beiden sie wirklich,
    gemeinsam und in Ruhe: Die Wiederholungsrunde im Duell hat **keinen Countdown**, dort
    gibt es den Wettlauf nicht, an dem die ganze Entscheidung hängt. Ein Ausschalten wäre
    billig zu haben – machbar, ohne dem Modul zu sagen, WELCHES Spiel es ist –, aber es
    gibt keinen Grund dafür. **Das steht hier, damit es als
    entschieden gilt und nicht als vergessen.**
  - Betroffen ist von alldem nur das Duell: Memoria, Bingo und Bomba haben **gar keine**
    Wiederholungsrunde.

  **DIE WIEDERHOLUNGSSPERRE** (November 2026, aus derselben Untersuchung wie die
  Distraktoren-Öffnung – siehe `bedeutung.js`). Das Duell zog sein ZIELWORT roh
  gleichverteilt:
  ```js
  activePool[Math.floor(Math.random() * activePool.length)]
  ```
  Es war damit **das einzige Vokabelspiel ohne jede Sperre** – Circus, Kastell, Principia
  und Issa gehen alle über `weightedPick`, das die zuletzt gezogenen Wörter sperrt.
  Gemessen in Lektion 24 (14 Wörter): **81 % der Partien** enthielten dasselbe Wort
  zweimal, **6,3 %** der Fragen direkt hintereinander. Selbst in der größten Lektion
  (L11, 39 Wörter) waren es noch 44 %. Nachher: **31 %** und **0 %**.

  | Lektion | Wörter | vorher | jetzt |
  |---|---|---|---|
  | L24 / L35 | 14 | 81 % | **31 %** |
  | L20 / L15 | 18–19 | 70 % | **24 %** |
  | L11 / L5 | 37–39 | 44 % | **11 %** |

  - **WARUM NICHT EINFACH `weightedPick`**, wie die vier anderen Spiele: Das liest den
    Vokabelkasten, und der gehört dem **Gerät**, nicht den beiden Spielenden. Das Duell
    verbucht seit November bewusst nichts – seine Auswahl nach dem Wissensstand einer
    dritten Person zu richten, wäre derselbe Fehler noch einmal, nur beim LESEN statt
    beim Schreiben. `zieheOhneKasten` hat deshalb die Sperre und sonst nichts.
    Nachgemessen mit absichtlich schiefem Kasten (die halbe Lektion auf „sitzt"): Die
    Auswahl bleibt gleichverteilt, Spanne **10 %** des Solls über 6000 Ziehungen.
  - **Die Sperre selbst ist aus `weightedPick` herausgezogen** (`_ohneZuletzt`,
    `_merken`). Zwei Zieher mit derselben, doppelt geschriebenen Sperre wären genau die
    Sorte Stelle, die auseinanderläuft – dieselbe Überlegung wie bei `kennungZuDatei()`
    im Test eine Änderung zuvor.
  - **Die Tiefe kommt aus `_merkTiefe`**, also ein Drittel des Topfes, höchstens vier.
    Bei 14 Wörtern sind das vier gesperrte – deshalb fällt die Sofortwiederholung auf
    glatt 0 % und die Partien-Quote nicht auf null: Nach vier Fragen darf sich ein Wort
    wiederholen, und eine Partie hat bis zu neun.
  - **Drei Tests haben die Seite gewechselt, statt wegzufallen** – wer eine Regel umdreht,
    prüft die neue, statt die alte nicht mehr zu prüfen:
    `test-wiederholung.js` behält den Duell-Eintrag mit `ohneKasten: true` (die Erwartung
    dreht sich auf NULL Einträge, alles andere – feste zweite Runde, keine
    Selbstfütterung – gilt unverändert), `test-kategorien.js` löst dieselben fünf
    Fragetypen aus wie vorher und verlangt, dass **nichts** herauskommt, und
    `test-achievements.js` prüft `markiereGespielt()` auf beides, was sein Kommentar
    verspricht: dass `bests` überlebt und dass keine Lernquote behauptet wird.
    `gegenprobe-duell.js` baut sieben Schäden ein und findet alle.
  - **VIER TESTFEHLER DABEI, und alle vier sind lehrreich:**
    1. **Die Decke von *Weitgereist* wird aus dem Quelltext abgeleitet** – aus den Dateien,
       die das Menü verlinkt, und den Kennungen, die sie speichern. Gesucht wurde nur
       `saveGameResult`. Mit einem zweiten Schreiber meldete der Test gleichzeitig „Decke
       12" und „duell speichert nie": **dieselbe Suche stand zweimal da**, und nur eine
       Fassung hatte den neuen Schreiber gelernt. Jetzt gibt es `kennungZuDatei()` einmal,
       von beiden Proben benutzt.
    2. **Der Test streifte die Kommentare nur aus dem Menü**, nicht aus den Dateien, in
       denen er die Kennungen sucht. Die Duell-Karte in `index.html` **erklärt** in einem
       Kommentar, dass das Duell `markiereGespielt('duell')` ruft – und `index.html` wird
       nach `Duell.html` gelesen. Der Kommentar bog die Kennung also auf `index.html` um,
       und weil sich `index.html` nicht selbst verlinkt, galt die Gruppe als unerreichbar.
       **Derselbe Fehler wie bei Duells Messschutz und Silentiums `MediaRecorder`, nur
       diesmal im Test selbst.**
    3. **Dieser Schaden war echt und FOLGENLOS zugleich** – und das ist der eigentliche
       Befund. Die Decke fiel still von 12 auf 11, aber die Deckenprobe blieb grün (die
       Höchststufe liegt bei 10, also unter **beiden** Zahlen), und die Abdeckungsprobe
       auch (sie fragt nur, OB eine Kennung gespeichert wird, nicht von wem). Die
       Gegenprobe hat ihn zuerst **verpasst**, und das war richtig: Es gab nichts zu
       finden. Erst eine neue Probe spricht ihn aus – **jede Spielkennung muss aus ihrer
       eigenen Datei stammen, keine aus dem Menü**, denn das Menü baut kein Spiel.
       Bewusst NICHT geprüft wird „erreichbare == alle Gruppen": Eine stillgelegte Karte
       darf in der Liste stehen bleiben, ohne im Menü zu sein (so stand Quaterniō dort).
    4. **Zwei Fälle in `gegenprobe-achievements.js` beschädigten den Normalfall nicht
       mehr.** Einer baute `['duell']` als „Spiel, das nie speichert" ein – seit es
       speichert, ist das der echte Stand; die Kennung ist jetzt eine erfundene
       (`niemalsgespeichert`), denn ein echtes, noch nicht gebautes Spiel würde den Fall
       still verrotten lassen, sobald es gebaut ist. Der andere hob die Höchststufe auf 12,
       um die Decke zu überschreiten – bei zwölf Gruppen liegt 12 aber **genau darauf**,
       und das ist nicht dasselbe wie darüber (derselbe feine Unterschied, den der Test
       bei Tabellenfest schon macht). Jetzt 13. **Eine Gegenprobe, die den Normalfall
       beschädigt, prüft nichts** – dieselbe Lehre wie bei *Imperātrīx*.

- **DER STUFENFILTER auf der Trophäenseite** (November 2026, gewünscht: „dass nur
  Achievements mit der Stufe Bronze/Silber usw. angezeigt werden"). Eine Knopfreihe
  *Alle · Bronze … Triumphus · Noch offen*.
  - **Gefiltert wird auf GENAU eine Stufe, nicht „ab".** So war es gewünscht, und es ist
    auch die nützlichere Frage: „Wo stehe ich auf Silber?" statt „Was habe ich alles."
  - **Die Knöpfe entstehen aus `TIER_NAMES`**, nicht aus einer zweiten Liste – wer eine
    achte Stufe einbaut, bekommt den Knopf umsonst. `test-profil.js` hält beide gegen
    einander.
  - **Gefiltert wird VOR dem Zeichnen, nicht in `renderCard`.** Sonst stünden die
    Überschriften über leeren Abschnitten, und ein leerer Abschnitt sieht nach einem
    Fehler aus. Aus demselben Grund treten auch die **Ehrentitel** bei gesetztem Filter
    zurück: Sie haben gar keine Stufe, stünden also unter jedem Filter unverändert da –
    und sähen dann aus, als hätten sie die gewählte.
  - **Bleibt nichts übrig, muss das DASTEHEN.** Eine leere Seite sieht aus, als wäre etwas
    kaputt, und man sieht nicht, dass man selbst einen Filter gesetzt hat.
  - Die Hinweiszeile „noch keine formen-spezifischen Erfolge" gehört zum UNGEFILTERTEN
    Stand. Mit gesetztem Filter wäre sie falsch: Dass gerade keine Gold-Kategorie da ist,
    heißt nicht, dass man keine Formen geübt hat.

- **Jede Trophäe sagt selbst, wohin sie gehört** (`bereich`: `allgemein` / `bestleistung` /
  `kategorie`). `Achievements.html` hatte die Zuordnung als feste Liste von vier Kennungen, und
  alles, was nicht darin stand, galt als Wortart – die neue Höhen-Trophäe erschien dadurch
  zwischen den Substantiven und Verben. Zwei Listen mit denselben Kennungen driften
  auseinander; jetzt steht die Zuordnung an der Definition.

## Arbeitsweise, die sich bewährt hat

- Vor größeren Änderungen kurz den Plan/Ansatz erklären, dann erst umsetzen.
- Nach jeder Code-Änderung: Syntax prüfen, dann mit jsdom funktional testen, bevor etwas als
  "fertig" gemeldet wird.
- Bei Unklarheiten über Lehrplan-Reihenfolge oder didaktische Gewichtung lieber nachfragen als
  eine Annahme zu treffen – der Nutzer ist Fachlehrer und hat klare Vorstellungen dazu.
