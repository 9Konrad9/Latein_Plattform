# Der Formenkatalog (formen.js)

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
