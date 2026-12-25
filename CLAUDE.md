# Lūdī Rōmānī / Latein-Arena – Projektkontext für Claude Code

Latein-Lernplattform zum Lehrbuch *Pontes* (Lektion 0–35 + T1–T4), Gymnasium Baden-Württemberg.
Browserbasiert, kein Server/Backend, kein Login – reines HTML/CSS/JS, Fortschritt liegt lokal im
`localStorage` des jeweiligen Browsers.

## Grundprinzip

Alle Spiele arbeiten mit echtem, lektionsgefiltertem Wortschatz aus `vocabulary.js` (900+ Einträge).
Schüler:innen wählen vor jeder Runde, bis zu welcher Lektion geübt werden soll (`lessonFilter.js`).
Formen werden **live generiert**, nicht aus festen Beispielsätzen – deshalb wiederholen sich Sätze
praktisch nie, und der Schwierigkeitsgrad wächst automatisch mit der Lektionsauswahl mit.

## Das Projektbuch ist aufgeteilt – lies die passende doku-Datei

Dieser Kern gilt **immer**: Grundprinzip, die API der zentralen Dateien, die Familie Cornelia,
die **Fallstricke** und der Lehrgang. Alles, was nur EIN Spiel oder EINE Sache betrifft, steht in
`doku/` – Fallgeschichten, Messungen, begründete Entscheidungen.

**DIE REGEL: Bevor du ein Spiel oder eine Sache aus dieser Tabelle änderst, lies die zugehörige
doku-Datei – ganz, nicht überflogen.** Dort steht, was schon einmal versucht und gemessen wurde,
was im Unterricht durchgefallen ist und warum eine Zahl so lautet; wer sie überspringt, baut
einen Fehler nach, der schon einmal etwas gekostet hat. Wer eine Entscheidung ändert, schreibt
die Begründung **dorthin** zurück, nicht in den Kern.

| doku-Datei | Zeilen | worum es geht |
|---|---|---|
| `doku/issacurrit.md` | 414 | Issa currit: Maßstab, Tempo, Tore, Hindernisse |
| `doku/silentium.md` | 317 | Silentium: Gäste, Pegel, Plätze, „langweilig sein" |
| `doku/trophaeen.md` | 291 | sieben Stufen, Ehrentitel, Name und Titel, Stufenfilter |
| `doku/scrinium.md` | 203 | Scrīnium: drei Modi, Takt, Fächer, Paradigma |
| `doku/duell.md` | 200 | Duell: Höhenmessung, Aufziehen, warum es nichts verbucht |
| `doku/nacharbeit.md` | 182 | der Riegel und die Geschichte der Wiederholungsrunde |
| `doku/satzbau.md` | 180 | Semantik 2a/2b/3, satzwertige Konstruktionen |
| `doku/issajump.md` | 171 | IssaJump: Sprunghöhe, Gegenstände, durchlässiger Boden |
| `doku/wortschatz.md` | 169 | Caesar, `auchLektionen`, Stufe 44, `meaningAb` |
| `doku/geloescht.md` | 168 | Vokabelzeit und Quaterniō: was daran zu lernen ist |
| `doku/kastell.md` | 113 | Kastell: Distraktoren, Passiv-Modus, unmögliche Fragen |
| `doku/formen.md` | 91 | Formenkatalog und die Quantitätsregel |
| `doku/bedeutung.md` | 85 | `canere`/„singen", die Distraktoren-Öffnung |
| `doku/module.md` | 80 | `progress.js`, Fehlerbanner, Zoomsperre, `review.js` |
| `doku/viaromana.md` | 57 | Satzglieder, der Ablativ-Modus |
| `doku/bingo.md` | 46 | Vokabel-Bingo |
| `doku/arcus.md` | 40 | Arcus: vier Modi |
| `doku/bomba.md` | 40 | Bomba: Lunte, Fehlschuss, Kartenuhr |
| `doku/memoria.md` | 34 | Memoria |

Die Landkarte am Kopf jeder Spieldatei sagt, **wo** etwas steht; die doku-Datei sagt, **warum** –
beides zusammen ersetzt das Suchen.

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
  (`recordCategoryAttempt`, `recordBest`, `recordCount`, `markiereGespielt`, `getTierSummary`,
  `getAchievementOverview`, `getEhrentitel`, `getTitel`/`setTitel`), im `localStorage`.
  **ZWEI ZIEHER, und die Wahl ist nicht beliebig:** `weightedPick(pool)` liest den
  Leitner-Kasten, `zieheOhneKasten(pool)` nicht – den zweiten brauchen Spiele zu zweit, die den
  Kasten eines fremden Geräts weder schreiben noch lesen dürfen (Duell, Scrīniums Paradigma).
  **Beide sperren die zuletzt gezogenen Wörter** (ein Drittel des Topfes, höchstens vier); die
  Sperre steht deshalb EINMAL, in `_ohneZuletzt()` und `_merken()` – zweimal geschrieben liefe
  sie auseinander. Die **Schieflage der Gewichtung bleibt und soll bleiben**: Was noch nicht
  sitzt, kommt häufiger dran. `test-auswahl.js` prüft beides. → `doku/module.md`, `doku/trophaeen.md`
- `formen.js` – **der Formenkatalog**: Die Engines rechnen, aber sie sagen nicht, WELCHE Formen
  eine Lektionsauswahl hergibt, wie häufig eine Form ist und wie sie heißt.
  `LudiFormen.nomenSlots(nounObj, maxLesson)` und `verbSlots(verbObj, maxLesson)` geben Listen
  von `{ form, label, weight, merkmale }` zurück; dazu `istPassivform(slot)`,
  `kannPersoenlichesPassiv(verbObj)` und `hatPassivFormen(verbObj)`. An den `merkmale` (art,
  modus, tempus, genus, person, numerus, kasus) hängt, welche Formen einander ähnlich sehen.
  **Die Lektionsgrenzen stehen hier NICHT noch einmal**, sondern kommen durchweg aus den Engines
  (`getKnownCases`, `getKnownCombinations`, `isImperativeKnown` …).
  **Der Katalog enthält KEINE Formen, die es nicht gibt**, und dabei ist **`hatPassivFormen`
  NICHT `kannPersoenlichesPassiv`**: Deponentien und *fierī* sind passiv GEBILDET und aktiv
  gemeint, sie haben keine anderen Formen – wer sie mitfiltert, löscht sie vollständig. Der
  Infinitiv braucht eine eigene Zeile.
  **DIE QUANTITÄT ENTSCHEIDET NICHT ÜBER DEN KASUS** (aus dem Unterricht gemeldet):
  `ohneLaengen(form)` und `gleicheSchreibung(a, b)` – zwei Formen sind für das Auge DIESELBE,
  wenn sie sich nur in der Länge unterscheiden. **Eine Unterscheidung, die am Schriftbild nicht
  zu treffen ist, darf kein Falsch kosten.** Betroffen sind die a- und die u-Deklination (91 von
  342 Nomen) und, weniger, die Verben; was die Spiele daraus machen, steht bei ihnen. → `doku/formen.md`
- `fehlerbanner.js` – **auf JEDER der 20 Seiten, und als erstes Skript**, vor `vocabulary.js` und
  den Engines: sonst fängt er deren Fehler nicht, und gerade die sind die interessanten
  (`test-fehlerbanner.js` prüft das). Fängt `error` **und** `unhandledrejection`. Er legt sein
  Element selbst an und hängt am `body` – ein `filter` auf einem Vorfahren machte aus `fixed` ein
  `absolute`. → `doku/module.md`
- `zoomsperre.js` – gegen das Aufziehen, **nur in den acht Vollbildspielen**. **NUR in Spielfelder
  einbinden** – auf einer Textseite wäre sie ein Schaden, wer schlecht sieht, muss heranholen
  können; **die Einbindung IST die Zustimmung**. Woran man ein Spielfeld erkennt: `height: 100vh`
  und `overflow: hidden`; `test-zoomsperre.js` LEITET die Liste daraus ab und prüft beide
  Richtungen. `user-scalable=no` hilft bei nichts – **iOS ignoriert es seit Version 10**. → `doku/module.md`
- `achievementToast.js` – Popup bei neu freigeschalteten Achievements. **Nicht in Spielen, die
  von Reaktion leben** (IssaJump, IssaCurrit, Scrīnium, Duell): dort kostet ein Popup mitten im
  Sprung genau das Herz, das es feiern wollte – gesammelt und am Rundenende gezeigt.
- **`review.js` ist im Dezember 2026 weggefallen**, als es nur noch eine Wiederholungsrunde gab –
  ein Modul, dessen Grund weggefallen ist, sieht sonst aus, als wäre dort noch etwas geregelt.
- `nacharbeit.js` – **der Riegel: erst die Fehler, dann das nächste Spiel** (Entscheidung des
  Fachlehrers: „Bevor die falschen Antworten nicht wiederholt sind … kann keine neue Runde oder
  ein anderes Spiel gestartet werden. Die Kinder sollen spielen dürfen, aber das Lernen darf
  nicht in den Hintergrund treten."). `merken(frage)` während der Runde,
  `starten(spielId, titel)` am Rundenende, dazu `zuruecksetzen()`, `anzahl()`, `offen()`,
  `loeschen()`, `zeigen(fertig)`. Eine Frage ist
  `{ aufgabe, wort, antworten[], richtig, kategorie?, hinweis? }`.
  - **SIE IST DIE EINZIGE WIEDERHOLUNGSRUNDE.** Zwölf Spiele rufen am Rundenende
    `LudiNacharbeit.starten(id, titel)`; ohne Fehler läuft es durch. Eine Runde IM Spiel gibt es
    nicht mehr.
  - **GEMERKT WIRD DIE FRAGE, WIE SIE AUF DEM SCHIRM STAND**, nicht das Wort, aus dem sie gebaut
    war – sonst stünden in der Wiederholung andere Antworten da, womöglich ohne die eine, auf
    die jemand hereingefallen ist.
  - **Kein Vokabelkasten in der Wiederholung, Kategorie-Zähler laufen weiter.** Wer ein Wort erst
    im zweiten Anlauf und mit der Antwort noch im Kopf trifft, hat es nicht gekonnt; Trophäen
    dagegen zählen Fleiß.
  - **MULTIPLE CHOICE, WEIL MAN DAMIT IMMER FERTIG WERDEN KANN.** Eine falsche Antwort zeigt die
    richtige und kommt zurück in die Schlange. Unbrauchbares wird verworfen, nicht aufgefüllt;
    zweites Hinterlegen **addiert**.
  - **Eine Zeile je Spiel**, weil der Riegel an zwei Stellen hängt, die es ohnehin gibt: dem
    Laden der Seite und `LessonFilter.show`. **Wer ein weiteres Spiel anhängt, prüft seinen
    Neustart-Knopf mit** – ein Knopf, der mit derselben Lektionsauswahl direkt neu startet, wäre
    die einzige Lücke. Nicht auf Silentium und Achievements (begründete Ausnahmen). Der Stilblock
    steht im Modul, nicht in `theme.css`: Die Schicht liegt über JEDER Seite. → `doku/nacharbeit.md`
- `bedeutung.js` – zerlegt eine Bedeutungsangabe in ihre **Sinne** und sagt, ob zwei Einträge
  sich einen davon teilen. `LudiBedeutung.kollidiert`, `waehleDistraktoren`,
  `waehleFalsche(ziel, auswahl, maxLektion, anzahl, alsText)`, `fuer(eintrag, maxLektion)`
  (wählt `meaningAb` aus) und `eindeutigerTopf(pool)` (Wörter, deren erste Bedeutungsangabe im
  Topf nur EINMAL vorkommt – für Bingo und Memoria).
  **Wozu:** Neben *canere* („ertönen") stand „singen" (aus *cantāre*) als FALSCHE Antwort – aus
  dem Unterricht gemeldet und der ärgerlichste Fehler, den dieses Projekt hatte.
  **Kommen keine drei sauberen Distraktoren zusammen, wird weniger zurückgegeben – nie
  aufgefüllt**; der Aufrufer nimmt dann ein anderes Wort. Drei Regeln stecken in `waehleFalsche`,
  alle drei gemessen: **Wortart zuerst** · bei zu wenigen Artgenossen **Öffnung auf alles schon
  Bekannte** (`lesson <= maxLektion`), aber erst unterhalb von acht gleichartigen Wörtern · **ein
  Platz bleibt der gewählten Lektion reserviert**, sonst wäre die richtige Antwort fast immer die
  einzige, die nicht nach alter Lektion aussieht. **Das ZIELWORT bleibt unberührt.** → `doku/bedeutung.md`
- **Der Caesar-Wortschatz** steht in `vocabulary.js` unter **`lesson: 36` bis `43`** – eine Stufe
  je Kapitel von *Bellum Gallicum* I 1–8, hinter T1–T4, **84 Einträge**; sie schalten die ganze
  Formenlehre frei. **Keine Eigennamen** (Entscheidung des Fachlehrers), keine Komparative,
  `perfectLesson`/`pppLesson` bleiben leer. Die Bedeutungen sind selbst geschrieben – **es gibt
  keine frei lizenzierte deutsche Caesar-Wortliste; wer erweitert, prüft das erneut.**
  `test-caesar.js` prüft gegen die Engines und, mit der Textdatei als Argument, gegen den Text. → `doku/wortschatz.md`
- **Die Lektionsauswahl beschriftet ihre Stufen** (`LESSON_LABELS` in `lessonFilter.js`):
  0 = „Salvē", 32–35 = „T1"–„T4", 36–43 = „Caesar 1"–„Caesar 8", 44 = „Konnektoren".
  Vorher gab es nur den
  Sonderfall 0, und die
  Transitio-Lektionen hießen „Lektion 32" bis „Lektion 35" – im Buch heißen sie T1–T4, und
  niemand sucht sie unter einer Zahl. **Wer eine Stufe ergänzt, ergänzt sie dort.**
- **EIN WORT KANN MEHREREN STUFEN ANGEHÖREN** (`auchLektionen`). Die Kapitel-Wortlisten des
  Lehrbuchs sind kumulativ, und **im Unterricht ist die EINZELLEKTION der Normalfall** – wer
  „nur Caesar 8" anklickt, bekäme sonst drei Wörter statt zwanzig.
  - **DER FALSCHE WEG WÄRE EIN ZWEITER EINTRAG** mit demselben Lemma: In einem Topf, der beide
    enthält, stünde die eine richtige Übersetzung als FALSCHE Antwort auf die andere – genau der
    Fehler, den `bedeutung.js` behoben hat. Stattdessen trägt der **vorhandene** Eintrag ein
    `auchLektionen: [43]`. Das Feld **ADDIERT nur**, es nimmt nie etwas weg.
  - **Der Topf wird in `lessonFilter.js` gebaut und nirgends sonst.** Die Zuordnung steht dort in
    `passt()` und wird **exportiert**; die Kacheln entstehen mit (`getAvailableLessons`).
  - **Tests leiten ihre Stufenliste ab, statt sie hinzuschreiben** (`test-caesar.js` aus
    `LESSON_LABELS`, `test-start.js` aus `getAvailableLessons`) – beide hatten vorher eine feste
    Obergrenze und haben neue Stufen stillschweigend nie angefasst.
  - **Stufe 44 „Konnektoren" ist kein Kapitel, sondern eine Übersicht** – 18 Einträge, kein
    einziger neu. **Eine reine Bedeutungsstufe** (null Nomen, null Verben, null Adjektive):
    Kastell, Principia, Scrīnium, Villa und die Satzbauspiele **lehnen sie ab**, und
    `test-start.js` prüft, dass sie das sauber tun. → `doku/wortschatz.md`
- `lessonFilter.js` – die Lektionsauswahl-Overlay-Komponente, von praktisch jedem Spiel genutzt.

## Aktive Spiele (Stand zuletzt)

**Zu jedem Spiel mit einem Verweis gehört eine doku-Datei; lies sie, bevor du das Spiel
anfasst.** Die Zahl dahinter ist ihr Umfang – damit der Verweis nicht nach Beiwerk aussieht.

- **CircusV.html** – reine Bedeutungsabfrage (Circus Maximus)
- **Duell.html** – Wortschatz-Duell zu zweit, zwei Spielfelder übereinander, das obere auf dem
  Kopf; **das einzige Spiel, das seine Höhe selbst ausrechnet**. **Es verbucht NICHTS** (nur
  einen Vermerk „gespielt" für *Weitgereist*), weil je Frage nur die schnellere der beiden
  Personen antwortet; zieht mit `zieheOhneKasten`. → `doku/duell.md` (200 Z.)
- **Principia.html** – Grundformen/Stammformen progressiv
- **IssaJump.html** – Jump-and-Run, Bedeutungsabfrage; das beliebteste Spiel der Arena. **Ein
  Sprung trägt genau EINE Reihe** – an dieser Zahl hängt, dass der Turm begehbar bleibt. → `doku/issajump.md` (171 Z.)
- **IssaCurrit.html** – Laufspiel von links nach rechts, Antwort-Tore in Zeitlupe; gewertet wird
  die Strecke, Fragen aus `fragen.js`. **Das Spielband füllt den Schirm NICHT** (festes
  Seitenverhältnis 3,2 : 1). → `doku/issacurrit.md` (414 Z.)
- **Kastell.html** – Formen-Kastell: Substantiv- und Verbformen über die komplette VerbEngine,
  drei Modi (der dritte nur Passiv), Bilder in `assets/kastell/`. Welche Formen es gibt, steht in
  `formen.js`; hier steht, was eine RUNDE daraus macht – **die Distraktoren folgen einer Regel,
  nicht dem Zufall**, und **eine Frage, die sich nicht sauber stellen lässt, wird nicht
  gestellt**. → `doku/kastell.md` (113 Z.)
- **Scrinium.html** – Kasusformen einsortieren, drei Modi (Kasus · Kasus × Numerus · ganzes
  Paradigma), Bilder in `assets/scrinium/`. **Die Mehrdeutigkeit ist der Lerngegenstand, nicht
  der Störfall**, und es hat **keinen Vokabelkasten**: gewichtet wird das PHÄNOMEN, nicht das
  Lemma. → `doku/scrinium.md` (203 Z.)
- **Villa.html** (Aedificium Rōmānum) – KNG-Kongruenz. Drei Adjektiv-Modi (regulär -us/-a/-um,
  i-Deklination, gemischt). Sechs Bild-Stufen für den Baufortschritt in `assets/villa/`.
- **ViaRomana.html** – zwei Modi: Satzglieder bestimmen (Knöpfe **gestaffelt** nach Lektion) und
  „Nur Ablativ: Welche Funktion?" (ab L7, gefragt wird mit dem **Fragewort**). → `doku/viaromana.md` (57 Z.)
- **Pendel.html** – klassische Pendelmethode (Subjekt → Prädikat → Objekt schrittweise), generiert
  aus echtem Wortschatz, mit Erklärung statt Übersetzungsauswahl am Ende.
- **Arcus.html** – satzwertige Konstruktionen, vier Modi (AcI · Participium coniunctum · Abl.
  abs. · gemischt). Alles Modusabhängige steht in `MODI`, die Lektionszahlen kommen aus den
  Engines. → `doku/arcus.md` (40 Z.)
- **Pronomina.html** – vier Modi: Possessiv (handkuratierte Sätze), Personal, Demonstrativ
  (hic/ille/is, KNG-Kongruenz-generiert), Relativ (quī/quae/quod – Kasus kommt von der Funktion
  im Nebensatz, NICHT vom Bezugswort!).
- **Quiz.html** – statisches Kultur-Quiz (`quizData.js`), nicht wortschatz-basiert.
- **Achievements.html** – Trophäensammlung-Übersichtsseite. → `doku/trophaeen.md` (291 Z.)
- **index.html** – Hauptmenü.
- **Silentium.html** – **kein Spiel, sondern ein Werkzeug für die Lehrkraft**, auf EINEM Gerät im
  Raum: Solange es still bleibt, kommt Besuch auf das Landgut. **Kein Vokabelkasten, keine
  Kategorie-Zähler** – Stillsein ist keine Lernleistung –, und **das Werkzeug muss während der
  Arbeit langweilig sein**. Vom Mikrofon wird nur der Pegel gemessen, nichts aufgenommen. → `doku/silentium.md` (317 Z.)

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
- **Memory.html** – **Memoria**, zu zweit an EINEM Gerät: das ruhige Gegenstück zur
  Fliegenklatsche. **Kein Vokabelkasten** (ein Fehlgriff heißt „ich habe vergessen, wo die Karte
  lag"), nur Wörter mit **eindeutiger** Bedeutung. → `doku/memoria.md` (34 Z.)
- **Bingo.html** – **Vokabel-Bingo**, die ganze Klasse gleichzeitig am eigenen Gerät, zwei Rollen
  in einer Datei. **Abgestimmt wird zwischen den Geräten NICHTS außer der Lektionsspanne** – daran
  hängt, dass es ohne Backend funktioniert. Kein Vokabelkasten. → `doku/bingo.md` (46 Z.)
- **Bomba.html** – ein geteiltes Gerät wandert im Kreis, Multiple Choice; wer die Bomba bei
  abgebrannter Lunte hält, verliert. Drei Regeln tragen es: **die Lunte ist unsichtbar** (keine
  Zahl, kein Balken), **Fehlschuss** und die **Kartenuhr**. Nur der ERSTE Versuch je Karte geht
  in den Vokabelkasten. → `doku/bomba.md` (40 Z.)

Gelöscht/nicht mehr vorhanden (bewusst entfernt, falls in altem Stand noch auftauchend):
Bollwerk.html, Kastell_backup.html, Adventura.html, Possessiv.html, Tabularium.html,
LektionsCheck.html, Genitiv.html (Compone!) – alle redundant zu neueren/reichhaltigeren Spielen.
Dazu **`Quartett.html` (Quaterniō)** und **`Lernzeit.html` (die Vokabelzeit)**, beide im November
2026 – nicht weil sie etwas doppelten, sondern weil sie sich im Unterricht nicht bewährt haben.
**Was daran zu lernen ist, steht in `doku/geloescht.md` (168 Z.)**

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
- **EINE WORTLISTE GEGEN DEN BESTAND HALTEN: nimm `pruef-caesar8.js` als Vorlage, nicht eine
  frisch geschriebene Normalisierung.** Verglichen wird nur der **Teil vor dem ersten Komma**.
  Ein Adjektiv steht als `"lātus, -a, -um"` in der Datenbank – wer die Nichtbuchstaben
  wegwirft, sucht nach `latusaum` und findet es nicht; dasselbe gilt für das Geschlecht in
  `middle` (`"multitūdinis f."` → `multitudinisf`). Beim Endungsabwerfen muss die **kürzeste**
  passende Endung weg, nicht die erste in der Liste. Der Preis für eine falsche Normalisierung
  ist ein Doppel-Eintrag für ein Lemma, das längst drinsteht – und das ist genau der Fehler,
  gegen den `bedeutung.js` gebaut wurde. → `doku/wortschatz.md`
- **Testverfahren**: Jede Änderung wird vor Auslieferung mit jsdom getestet (Syntax-Check per
  `node --check`, dann funktionaler Test durch Laden der HTML-Datei mit `runScripts: 'dangerously'`).
  localStorage funktioniert unter `file://`-URLs in jsdom nicht zuverlässig – bei Bedarf mit
  In-Memory-Ersatz oder `http://`-Basis-URL umgehen.
  Testumgebung liegt in `C:\Users\konra\latein-tests` (Node + jsdom), bewusst AUSSERHALB des
  OneDrive-Ordners – `node_modules` gehört nicht in die Synchronisierung und nicht ins Repo.
  Wiederverwendbare Testbasis dort: `harness.js` (`loadScripts([...])` → `{ ev, errors }`).
  **Eine Reparatur dort lebt nur auf EINER Maschine.** Dagegen `werkzeuge/` im Projekt:
  Zweitschriften, die nicht laufen, sondern überleben. `welche-tests.js` meldet selbst, wenn
  seine abweicht (`--sichern`); die ~45 Tests sind noch ungesichert. → `werkzeuge/LIESMICH.md`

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

**Was hier steht, ist wirklich offen.** Was gebaut und entschieden ist, steht in `doku/` – samt
den Begründungen, die man braucht, bevor man eine dieser Entscheidungen umdreht: Nacharbeit,
Satzbau-Semantik (Stufen 2a/2b/3, satzwertige Konstruktionen), Trophäen, Caesar-Bedeutungen.

- **`rēs pūblica` und die anderen mehrwortigen Nomen KNG-kongruent beugen.** Heute bleiben Dativ,
  Akkusativ und Ablativ `null` („lieber eine Lücke als eine erfundene Form"), und *rem pūblicam*
  fällt damit aus den Formenspielen – in der Caesar-Lektüre ist es häufig. Sauber wäre: beide
  Wörter eigenständig und kongruent beugen (bei *rēs familiāris* i-Deklination).
- **Kastell: die beiden Lesarten einer Form als richtig werten.** So war es entschieden, gebaut
  ist die engere Fassung (Mit-Lesart nie als falsche Antwort, dafür in der Erklärung benannt) –
  generisch angewandt stimmten ab L9 in **62 % der Runden zwei oder drei von vier Knöpfen**, das
  wäre ein anderes Spiel. → `doku/kastell.md`
- **Die Abzeichenbilder für Lorbeer, Purpur und Triumphus fehlen.** Bis dahin trägt die Karte das
  Diamant-Abzeichen mit einem farbigen Ring; wer sie ergänzt, trägt sie in `STUFEN` in
  `Achievements.html` ein. → `doku/trophaeen.md`
- **Drei Datenbestände sind NIE gegengelesen worden** – wer dort etwas ändert, ändert eine
  Schätzung, keine fachliche Entscheidung: `thema` (342 Nomen), die Sachfelder (`feld` an 254
  Nomen, `objFeld` an 98 Verben) und damit Semantik Stufe 2b. Bestätigt sind nur `valenz`,
  `subjBelebt`, `belebt` und die 22 strittigen Einträge von Stufe 2a. Prüfseiten:
  `bau-thema.js`, `bau-objektseite.js`.
- **`nōn ignōrāre` trägt `perfect: "nōn īgnōrāvī"`** – Lemma ohne, Perfekt mit Makron auf dem i.
  Eines von beidem ist falsch (Pontes schreibt *ignōrāre*).
- **`Imperātrīx`: der Kontext der beiden Belegstellen ist ungeprüft.** Je eine Stelle bei Cicero
  und Plinius im Georges; gebraucht Cicero das Wort übertragen, stützt sie unsere Verwendung
  nicht. Wer den Artikel öffnet, trägt Werk und Buchzahl in `progress.js` und
  `doku/trophaeen.md` nach.
- **Klassische Vokabelspiele digitalisieren.** Vom Fachlehrer ausgewählt (September 2026),
  noch nichts davon gebaut, Reihenfolge offen. Der harte Filter für alle: kein Server, kein
  Login – nichts darf Geräte untereinander abstimmen müssen. Jedes Spiel läuft entweder an
  EINEM Gerät oder am Beamer für alle.
  **BERICHTIGUNG (Dezember 2026): „noch nichts davon gebaut" gilt seit Oktober 2026 nicht mehr** –
  Bingo, Bomba und Memoria stehen, Quaterniō stand und ist wieder weg. Der Satz blieb drei Monate
  stehen, während zwei Zeilen darunter das Gegenteil stand. **Berichtigt statt gestrichen, damit
  sichtbar bleibt, dass ein datierter Stand nichts über heute sagt.**
  - **Heißer Stuhl.** Die Klasse sieht das Wort am Beamer, eine Person nicht und muss es aus den
    Umschreibungen erraten.
  - Noch in der Diskussion: **Montagsmaler**. Das Hindernis ist die Wortauswahl – nur ein Teil des
    Wortschatzes ist zeichenbar. `belebt` hilft dabei NICHT: unter `belebt: "sache"` stehen
    *culīna*, *tunica* und *statua* neben *ōtium*, *labor*, *mors* und *gaudium*. **`feld` hilft
    weiter, reicht aber nicht**: `ding` und `ort` sind fast durchweg zeichenbar, `abstrakt` fast
    durchweg nicht – damit ist die Auswahl grob vorsortiert. Die Entscheidung „kann man das
    malen?" bleibt trotzdem eine eigene.

  **Quaterniō ist daran gescheitert, dass nur jeder dritte Zug einer Partie überhaupt eine
  Zuordnung war** – vor dem nächsten Spiel dieser Art lohnt die Frage, wie viele Züge einer
  Partie wirklich Lernen sind (`doku/geloescht.md`).

- **Wer eine Achievement-Kategorie ergänzt, trägt sie in `CATEGORY_META` ein** – sonst
  erscheint sie auf der Trophäenseite mit dem Ersatznamen, also ohne Symbol und ohne
  Erklärung. Und wer ein Spiel löscht, trägt seine Kategorien in
  `STILLGELEGTE_KATEGORIEN` ein (siehe Quaternio oben): Der gespeicherte Wert bleibt,
  die Trophäe verschwindet.
- Achievement-Kategorie-Tracking (`recordCategoryAttempt`) ruft inzwischen jedes Spiel auf, das
  eine sinnvolle Kategorie hat – seit September 2026 auch IssaJump. Ohne bleibt nur Quiz.html
  (Kulturwissen, kein Wortschatz).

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
