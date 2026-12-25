# Was wieder herausgeflogen ist

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

**`Quartett.html` (Quaterniō) ist im November 2026 dazugekommen** – anders als die sieben
in `../CLAUDE.md` nicht, weil es etwas doppelte, sondern weil es **seinen Zweck nicht erfüllt hat**:
„Es verwirrt die Schülis mehr, als dass es hilft" (Fachlehrer). Es stand vier Wochen, davon
die letzten zwei stillgelegt. Was daran zu lernen ist, steht weiter
unten in dieser Datei.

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
  (`probe-titel.js`, Tabelle in `trophaeen.md`). **Eine Trophäe anzulegen kostet drei Zeilen und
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
  `latein-tests` stand damals nicht unter Versionskontrolle – gelöscht wäre endgültig
  gewesen. (Seit dem 25. Dezember 2026 ist es ein eigenes privates Repo; der Grund, die
  Dateien abzulegen statt zu löschen, gilt trotzdem weiter.) Sie liegen
  **ausserhalb** des Hauptordners, damit der Gesamtlauf (`test-*.js`) sie nicht findet.
- Stehengeblieben sind zwei Dinge mit Absicht: der `passt()`-Export in `lessonFilter.js`
  (siehe `wortschatz.md`) und der aufsummierte Wert unter `zaehler.lernzeiten` im Speicher – er
  schadet dort nicht und wird nur noch gelesen, wenn es die Trophäe wieder gibt.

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
