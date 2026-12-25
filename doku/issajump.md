# IssaJump.html - Issa springt

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- **IssaJump.html** – Jump-and-Run, Bedeutungsabfrage. Das beliebteste Spiel der Arena;
  drei Dinge daran sind gemessen und nicht geraten (September 2026, nach Rückmeldung
  des Fachlehrers):
  - **Ein Sprung trägt genau EINE Reihe.** Issa steigt 207 px – diskret gerechnet, die
    Schulformel sagt 202,5, und deshalb leitet `SPRUNGHOEHE` den Wert aus der Physik ab,
    statt ihn hinzuschreiben. Die Reihenabstände liegen bei **125–145**: eine Reihe hat
    62 px Luft, zwei Reihen fehlen 43 px. Vorher waren es 95–130, und damit schaffte ein
    Sprung zwei Reihen mal so und mal nicht – je nachdem, was der Würfel für die beiden
    Abstände ergeben hatte. Genau daher kam „man kann scheinbar eine Plattform
    überspringen, aber es reicht nicht ganz".
    **Der schlimmste Fall stand woanders:** Die erste gebaute Reihe hatte einen festen
    Abstand von 100 px zur Startplattform. Zwei davon sind 200 – weniger als ein Sprung.
    Gefunden hat das der Test, nicht das Lesen.
  - **Nach einer falschen Antwort setzt Issa auf der RICHTIGEN Plattform derselben Reihe
    auf.** Vorher fiel sie von der falschen weiter und landete oft gleich noch einmal
    daneben – und sie bekam nie zu sehen, welche die richtige gewesen wäre. Dazu gehört
    eine zweite Sperre: Eine Reihe wird **genau einmal** beantwortet
    (`beantworteteReihen`), sonst zählte das zweite Aufsetzen als zweite Antwort.
  - **Zwei Gegenstände, beide römisch und beide mit einem Grund.**
    `scutum`: Zehn Sekunden lang kostet eine falsche Antwort kein Herz – er schützt das
    SPIEL, nicht das Lernen: Was falsch war, geht trotzdem als falsch in den
    Vokabelkasten, sonst ließe sich Fortschritt erkaufen. Gegen den Sturz aus dem Bild
    hilft er nicht.
    `catapulta`: **469 px, drei Reihen – also über ein Antwort-Feld hinweg. Eine Frage
    fällt aus, und genau das ist die Belohnung** (Entscheidung des Fachlehrers: dem
    Lerneffekt schadet eine übersprungene Frage nicht).
    Zwei Anläufe davor waren zu zaghaft und beide im Unterricht durchgefallen: Erst warf
    der Katapult genau **auf** das Antwort-Feld – man kam an, ohne geschaut zu haben,
    wohin, und verlor ein Herz. Dann auf die neutrale Reihe direkt darunter – sauber,
    aber ohne Gewinn, weil die dafür eingeschobene Reihe genau das kostete, was der Wurf
    sparte.
    Die 469 px sind nicht frei gewählt: Drei Reihen sind höchstens 435 auseinander, vier
    mindestens 500. Der Wurf endet also immer auf einer **neutralen** Reihe.
    Eine überflogene Reihe gilt als durch (`handlePlatformLanding` streicht beim Aufsetzen
    alle Antwort-Reihen unterhalb) – sonst zeigte die Anzeige weiter deren Wort, obwohl es
    nicht mehr zu erreichen ist. Gezählt wird dafür nichts: Eine übersprungene Frage ist
    weder richtig noch falsch.
    `test-issa.js` prüft, **worauf** der Wurf endet, nicht nur wie weit er trägt.
    Beide Gegenstände sind vorerst mit Canvas gezeichnet (rundes Scutum mit Buckel,
    Onager mit Wurfarm); Bild-Assets können an dieselbe Stelle wie die Plattformen.
    Häufigkeit nach dem ersten Klassentest halbiert: 11 % (Katapult) und 8 % (Scutum)
    je passender Reihe, also rund alle siebzehn Reihen ein Fund.
  - **DER DURCHLÄSSIGE BODEN: VERSUCHT UND NACH ZWEI TAGEN ZURÜCKGENOMMEN**
    (4.–6. November 2026). Gemeldet hatte der Fachlehrer: „man kann gar nicht abstürzen,
    der Boden ist undurchlässig"; Maßstab war **Doodle Jump**, wo man verliert, sobald
    man unten aus dem Bild fällt. Der Befund war richtig, `loseLife()` war toter Code –
    **die Lösung war es nicht.** Sie steht vollständig im Commit `dc83825`; was unten
    gemessen ist, gilt weiter und ist der nächste Anlauf wert.
    - **WORAN SIE GESCHEITERT IST, und das ist der eigentliche Eintrag hier:** Die Regel
      nahm jede DRITTE Reihe aus dem Turm (die beantworteten Antwort-Reihen). Reihen
      liegen 125–145 px auseinander, **ein Sprung trägt 207** – über einer
      weggefallenen Reihe klaffte also eine Lücke von zwei Abständen, **250 bis 290 px.**
      Aus dem Unterricht: „Nachdem die Kinder durch zuvor ausgeblendete Plattformen
      weiter runtergefallen waren, wurden sie vom unteren Rand aufgefangen, aber es war
      keine erreichbare Plattform mehr da, von der aus sie wieder nach oben hätten
      springen können." Nachgemessen: **27 % aller Übergänge im Turm waren
      unüberwindbar** (51 von 187, weiteste Lücke 284 px). Issa saß unten fest, bis die
      Herzen alle waren.
    - **DIE REGEL „ein Sprung trägt genau EINE Reihe" IST DER GRUND, WARUM DER BODEN
      GESCHLOSSEN IST.** Beides zusammen geht nicht: Wer Reihen entfernt, muss die
      übrigen enger setzen – also die Sprungphysik oder die Reihenabstände mit ändern,
      nicht nur die Durchlässigkeit. Diese Kopplung stand nirgends, und genau sie ist
      beim Bauen übersehen worden.
    - **WARUM VIERZIG TESTS ES NICHT FANDEN:** Es gab keine Ausnahme, keine ungültige
      Zahl, keinen roten Banner. Das Spiel lief einwandfrei weiter und war trotzdem
      unspielbar. `test-issa-lauf.js` fragt „wirft es?", `test-antworten.js` fragt „zeigt
      es etwas Falsches?" – **„führt es irgendwohin?" hat keiner gefragt.** Die Probe
      dafür steht jetzt in `test-issa.js` und bleibt, obwohl die Regel weg ist: Sie
      prüft, dass über jeder Ebene die nächste in `SPRUNGHOEHE` liegt (heute 0 von 260
      Stellen zu weit, weiteste Lücke 145 px). **Die Gegenprobe musste umgebaut werden:**
      Erst maß sie nur die Stelle, auf der Issa nach dem Sturz steht – das traf den
      Schaden in 1 von 40 Läufen, eine Gegenprobe, die meistens grün bleibt, ist keine.
      Jetzt prüft sie jede Stelle im Turm und findet 51 von 187.
    - **Der Erklärtext auf dem Startbild ist trotzdem berichtigt geblieben.** Er behauptete
      seit September fälschlich „Eine falsche Plattform lässt Issa durchfallen" – sie setzt
      auf der RICHTIGEN Plattform auf. Das war ein eigener Fehler und hat mit dem Boden
      nichts zu tun. **Kein Test liest Prosa.**

    Was damals gemessen wurde und weiter gilt:
    - **Gemessen, woran es lag:** Eine Antwort-Reihe sind VIER Plattformen à 88 px auf
      400 px Breite. Die größte Lücke misst **19,6 px**, Issa ist **34 px** breit –
      durch **0 von 136** Reihen passte sie. Jede dritte Reihe war ein geschlossener
      Boden quer durchs Bild. Von 600 freien Fällen aus dem Turm kamen **4 %** unten
      heraus; alle 282 Stürze in echten Läufen lagen im **Startbereich**, wo unter der
      Startplattform nichts liegt.
    - **SCHMALERE ANTWORTPLATTFORMEN SIND NICHT DER WEG**, und das ist durchgerechnet:
      bei 48 px (gut der Hälfte) passt Issa durch **14,8 %** der Breite, bei 56 px durch
      8,2 %, bei 72 px durch 0,1 %. Eine neutrale Reihe (66 px, EINE Plattform) lässt sie
      zu **82 %** durch. **Vier lesbare Antworten nebeneinander können also kein
      Doodle-Jump-Boden sein** – die Beschriftung ist im Median 62 px breit, bei p90
      88 px, und 68 der 663 Bedeutungen ragen schon heute über ihre Plattform hinaus.
      Die Beschriftung muss zur Landefläche passen: Wer auf ein Wort zielt, das breiter
      ist als seine Plattform, fiele sonst trotz richtiger Wahl hindurch.
    - **Der damalige Weg war, es über die ZEIT zu lösen statt über die Breite:** Eine
      Reihe trägt nur, solange ihre Frage offen ist; danach blendet sie aus (75 Bilder,
      aus der Sprungbahn abgeleitet) und ist weg. Das hat gewirkt – **28 % der freien
      Fälle endeten unten aus dem Bild statt 0 %** – und es hat eben dadurch den Turm
      zerlegt. Ein Sturz kostete ein Herz, nicht sofort den Lauf.
    - **Meine Simulation hat die Sackgasse nicht gesehen, und sie hätte es können.** Sie
      meldete „1 bis 5 von 60 Läufen enden am Sturz" und zählte einen Lauf, in dem Issa
      unten festsitzt, als „noch offen" statt als Befund. Dazu steht im Buch schon der
      Satz „Ein Kind steuert schlechter als diese Simulation" – richtig, aber zu
      harmlos: Das Problem war nicht die Steuerung, sondern die Geometrie.
    - **Für einen nächsten Anlauf** bliebe von den Messungen oben der harte Teil: Vier
      lesbare Antworten nebeneinander können kein durchlässiger Boden sein. Wer es
      wieder versucht, muss zuerst die **Reihenabstände** anfassen, nicht die
      Durchlässigkeit – und `test-issa.js` prüft seitdem, dass der Turm dabei
      begehbar bleibt.
  - **KEIN Pergament um dieses Spielfeld**, anders als bei allen anderen Spielen. Der
    Bogen hält dort Text, hier hielte er ein Bild – Mehrwert null, Kosten 14 % Spielhöhe
    im Querformat (gemessen). Dazu kam ein Nebeneffekt, der nicht offensichtlich ist:
    Das `filter: drop-shadow` des Pergaments macht aus jedem `position: fixed` darin ein
    `absolute`. Damit sassen die Steuerpfeile wieder auf der Bühne statt am
    Bildschirmrand, obwohl die Querformat-Regel sie längst hinausgeschickt hatte.
  - **Eine Stelle für neue Reihen** (`baueNaechsteReihe()`). `resetGame()` hatte eine
    eigene Schleife und bekam die Zusatzreihe hinter einem Katapult nicht mit – die
    Katapulte des Startbildschirms warfen deshalb weiter aufs Antwort-Feld.
  - **Die Wiederholungsrunde endet an dem, was AUSSTEHT – nicht an einer Zahl.**
    Aus dem Unterricht gemeldet (September 2026): „Irgendwann waren keine Vokabeln mehr, nur
    noch Springen." Die Runde endete nach `LudiReview.offen(wdh)` Antworten. Wer eine
    Antwort-Reihe **übersprang**, erreichte diese Zahl nie: Die überflogene Reihe gilt als
    durch (`handlePlatformLanding` streicht alles darunter), **gezählt wurde sie nicht**. War
    die Warteschlange danach abgebaut, wuchs nur noch neutraler Boden nach – ein Lauf ohne
    Ende. Der Weg dorthin war der Katapult, der ja genau über ein Antwort-Feld hinwegträgt.
    Zwei Dinge dagegen, beide nötig:
    - **In der Wiederholung gibt es keine Gegenstände.** Aus demselben Grund wie die ruhenden
      Herzen: Das Spiel ist entschieden, wiederholt wird nur noch. Der Katapult überspränge
      genau die Frage, die man nochmal sehen soll, und das Scutum schützt vor einem
      Herzverlust, den es dort gar nicht gibt.
    - **`wiederholungFertig()`** statt eines Zählers: fertig ist, wenn kein Wort mehr in der
      Warteschlange steht UND keine offene Antwort-Reihe mehr auf dem Schirm ist. Geprüft wird
      auch direkt nach dem Streichen der passierten Reihen – sonst bliebe ein Aufsetzen auf
      einer NEUTRALEN Plattform unbemerkt, und genau dort endet der Katapultwurf.
    **Die Lehre:** Zwei Zahlen, die zusammenpassen müssen, passen irgendwann nicht mehr
    zusammen. `reviewAnswered` ist deshalb ersatzlos weg – was aussteht, steht in den
    Plattformen selbst. `test-issa.js` prüft beides mit Gegenprobe.
  - **Die erreichte Höhe ist eine zweite Bestleistung** (September 2026, von Schüler:innen
    gewünscht). Sie steht im Hauptmenü auf der Karte („🏆 1420 m hoch · Vokabeln 38/45") und
    trägt die Trophäe *Himmelsstürmerin* (200 / 500 / 1000 / 2000 m).
    - **Warum ein eigenes Fach und nicht `bestScore`:** `bestScore` ist im ganzen Projekt die
      Lernquote, und Hauptmenü wie Trophäenseite lesen sie als „richtig von gesamt". Eine Höhe
      hätte dort keine Bezugsgröße und käme als „142 / 45" heraus. Dafür gibt es
      `LudiProgress.recordBest(gameId, name, wert)` / `getBest(...)` mit dem Fach `bests`.
    - **Sie ist trotzdem eine ehrliche Lernmarke**, anders als Silentiums Stille: Höher kommt
      nur, wer trifft – drei Herzen enden den Lauf. Eine Antwortreihe liegt je drei
      Plattformreihen auseinander, also rund 40 Meter; 200 m sind etwa fünf Wörter am Stück,
      2000 m etwa fünfzig.
    - **Nicht aus der Wiederholungsrunde.** Dort kosten Fehler kein Herz, Issa könnte also
      beliebig steigen. Heute ist der Zweig ohnehin unerreichbar (`endGame()` läuft nur über
      die Herzen, und `startReview()` setzt den Zähler auf null) – die Sperre steht da, damit
      das so bleibt.
    - **Gefundener Fehler, der leicht wiederkommt:** `saveGameResult()` baut den Spieleintrag
      NEU. Die frisch gespeicherte Höhe war damit nach der nächsten Runde wieder weg. Wer dort
      ein Feld ergänzt, muss es in der Übernahmezeile mitnennen. Gefunden vom Test, nicht beim
      Lesen.
  - **Die Wortart-Zähler laufen jetzt mit** (`Substantiv`/`Verb`/`Adjektiv`) – der offene Punkt
    aus `../CLAUDE.md` ist damit erledigt. Wie in den fünf anderen Spielen laufen sie **auch in
    der Wiederholung** weiter, während der Vokabelkasten dort ruht.
  - **Trophäen werden gesammelt und erst am Rundenende gezeigt**, nicht als Einblendung während
    des Laufs. In einem Spiel, das von Reaktion lebt, kostet ein Popup mitten im Sprung genau
    das Herz, das es feiern wollte. IssaJump bindet deshalb `achievementToast.js` gar nicht ein.
  - **Der Fehlerbanner hat sich bezahlt gemacht** – hier kam der `keys`-Fehler mit
    Zeilennummer herein statt als „bei Issa kommen Fehler". Er steckt seit Oktober 2026
    in `fehlerbanner.js` und läuft auf **allen** Seiten; die eigene Fassung hier ist weg.
