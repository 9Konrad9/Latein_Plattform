# Trophaeen, Ehrentitel, Profil

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
    im November 2026 entschieden; siehe `duell.md`.**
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
