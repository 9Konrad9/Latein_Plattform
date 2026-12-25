# ViaRomana.html - Satzglieder und Ablativ

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
