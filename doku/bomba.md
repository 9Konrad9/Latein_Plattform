# Bomba.html - die Bomba

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- **Bomba.html** – ein geteiltes Gerät wandert im Kreis, Multiple Choice; wer die Bomba bei
  abgebrannter Lunte hält, verliert. Drei Regeln tragen das Spiel, alle drei nach Rückmeldung
  des Fachlehrers so entstanden – nicht ohne Not daran drehen:
  - **Die Lunte ist unsichtbar.** Keine Zahlen, aber auch **kein Balken**: Dort stand zuerst
    einer, und der war genau die Uhr, die es nicht geben darf – wer sieht, dass ein Viertel
    übrig ist, passt das Ende ab. Dauer je Runde gewürfelt (40–85 s). `luntenRest` darf das
    DOM an keiner Stelle erreichen; `test-bomba.js` prüft das, indem es die Kopfleiste bei
    voller und bei fast abgebrannter Lunte Zeichen für Zeichen vergleicht.
  - **Fehlschuss.** Der erste Fehler auf einer Karte zündet mit 50 %, der zweite auf derselben
    Karte sicher. Ohne diese Regel war ein Fehler folgenlos: Man klapperte alle vier Felder ab
    und lag am Ende immer richtig – Nichtwissen war gratis. Gezählt wird je **Karte**, nicht je
    Runde: Das Gerät wandert, niemand darf für den Fehler einer anderen Person haften.
  - **Kartenuhr.** Läuft die Zeit für eine Karte ab, zählt das wie eine falsche Antwort –
    dieselbe Fehlschuss-Regel, zwei Auslöser. Ohne sie lohnte sich Trödeln: Wer das Wort nicht
    weiß, steht beim Tippen vor 37,5 % Sofortverlust (75 % daneben × 50 % Zündung), Abwarten
    war dagegen billig. Bemessen wie im Circus (feste Denkzeit + Lesezeit aus dem, was auf der
    Karte steht, 3 Wörter/Sekunde): gemessen 10,4 s für kurze, 14,2 s für lange Karten. Sie ist
    absichtlich NICHT knapp – Raten ist hier teuer und soll es bleiben.
    Diese Uhr **darf** sichtbar sein, anders als die Lunte: Sie sagt nichts über den Stand der
    Bombe. Sie sitzt deshalb am Fuß der Frage-Karte, nicht oben bei der Bombe.
  - **Nur der ERSTE Versuch je Karte geht in den Vokabelkasten.**
  Die Bestleistung steht unter einem eigenen `localStorage`-Schlüssel (`ludi_bomba_best`), nicht
  in `saveGameResult`: Sie gehört der Gruppe, nicht dem Gerät.
  **Ton, zwei Fallen – beide am iPad aufgetreten:**
  - iOS gibt die Tonausgabe erst frei, wenn INNERHALB einer Berührung etwas abgespielt wurde.
    Einen `AudioContext` nur anzulegen reicht nicht – es braucht `resume()` **und** einen
    stummen Puffer in derselben Geste (`tonFreischalten()`).
  - **Der Lautlos-Schalter würgt WebAudio ab**, weil Safari es als Umgebungston führt, während
    Videos und Musik weiterlaufen. Bestätigte Ursache beim ersten Klassentest. Von der Seite aus
    weder erkennbar noch umgehbar: Der Kontext meldet brav `running`. Deshalb der Hinweis auf
    dem Startbildschirm. Wer das wirklich beheben will, muss den Ton über ein `<audio>`-Element
    statt über WebAudio erzeugen – dann läuft er über den Medienkanal, an dem der Schalter
    nichts ändert. Das hiesse Tondateien ins Projekt zu legen (oder als Daten-URI einzubetten).
