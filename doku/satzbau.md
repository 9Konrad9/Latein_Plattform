# Satzbau-Semantik (sentenceEngine.js)

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
