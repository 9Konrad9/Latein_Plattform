# IssaCurrit.html - Issa currit

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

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
