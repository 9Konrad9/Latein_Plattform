# Duell.html - Gladiatoren-Duell

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
