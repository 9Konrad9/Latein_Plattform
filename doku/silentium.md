# Silentium.html - das Werkzeug fuer die Lehrkraft

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
