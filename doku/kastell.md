# Kastell.html - Formen-Kastell

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
