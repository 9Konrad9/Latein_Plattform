# Bingo.html - Vokabel-Bingo

Teil des Projektbuchs der Latein-Arena. Der Kern steht in `../CLAUDE.md`;
hier liegen die Fallgeschichten und Messungen dazu. **Wer an dieser Sache
arbeitet, liest das hier zuerst** - die Begruendungen stehen nur noch an
dieser einen Stelle.

- **Bingo.html** – **Vokabel-Bingo** (Oktober 2026). Das erste Spiel, bei dem die ganze Klasse
  GLEICHZEITIG am eigenen Gerät spielt – und es braucht trotzdem keinen Server. Eine Datei,
  zwei Rollen: *Beamer: Wörter aufrufen* (Lehrkraft, ruft die lateinischen Wörter auf, führt
  die Aufrufliste) und *Mein Spielfeld* (4×4-Karte mit deutschen Bedeutungen).
  **Abgestimmt wird zwischen den Geräten NICHTS ausser der Lektionsspanne** – alle ziehen aus
  demselben Topf, und mehr als „bis Lektion 12" muss nicht synchron sein. Genau daran hängt,
  dass das Spiel ohne Backend funktioniert.
  - **Der Topf enthält nur Wörter mit EINDEUTIGER Bedeutung.** Sonst steht auf der Karte
    „rufen", die Lehrkraft ruft *vocāre* – und die Kachel stammte von *clāmāre*. Beim
    Nachprüfen stünde das falsche Wort da, und niemand könnte entscheiden, wer recht hat.
    Genommen wird die **erste** Bedeutungsangabe, abgeschnitten vor Komma, Semikolon und
    Klammer: „arbeiten, sich bemühen; (+ Abl.) an etwas leiden" passt auf keine Kachel,
    „arbeiten" schon. Gemessen kostet das wenig: bis L12 fallen 42 von 386 Wörtern weg
    (*et/-que/atque* für „und", *caedere/occidere* für „töten"), bis L22 68 von 625.
  - **Bei Bingo nennt die Karte die vier LATEINISCHEN Wörter ihrer Reihe.** Das ist die
    einzige Brücke zwischen Schülergerät und Aufrufliste – die Lehrkraft schlägt die vier
    nach, und fertig. Ohne diese Zeile müsste sie sechzehn deutsche Kacheln zurückübersetzen,
    und ein falsch gerufenes Bingo wäre nicht zu widerlegen. Ein Kartencode mit gesätem
    Zufall wäre die aufwendigere Alternative gewesen; vier Wörter tun es auch.
  - **Kein Vokabelkasten**, wie bei der Fliegenklatsche und aus demselben Grund: Das Gerät
    kann nicht prüfen, ob ein Kreuz zu Recht gesetzt wurde. `test-bingo.js` prüft das.
  - Die Bedeutung des aufgerufenen Wortes bleibt **verdeckt** und kommt nur auf Knopfdruck –
    sie gleich mitzunennen nähme dem Spiel die Übung.
  - Die Kacheln sind dieselben Marmortafeln wie auf dem Brett der Fliegenklatsche
    (`assets/ui/marmor.png` per `border-image`, Randbreiten in **em**). Markiert heisst
    gestempelt: eine Scheibe in `--pompeji` UNTER der Schrift (gemessen 7,41 für `--ink` auf
    der gestempelten Fläche, 6,34 für den Rand auf dem Marmor).
  - **Das aufgerufene Wort liegt auf der Schriftrolle, nicht auf der blanken Wand** – dieselbe
    dreiteilige Rolle wie das Satzfeld in Arcus. Aus dem Unterricht gemeldet und dann gemessen:
    Die Wand reicht von Weiss in den Steinen bis fast Schwarz in den Fugen, `--pompeji` steht
    darauf **zwischen 7,53 und 2,54** – je nachdem, wo ein Buchstabe gerade hinfällt. Am Beamer
    ist das Wort dann mal lesbar und mal nicht. Auf dem Pergamentband sind es gleichmässige
    **6,16** (und 11,24 für die Bedeutung in `#3b2a18`). Randbreiten in `clamp()`, damit die
    Rolle vom iPad bis zum Beamer mitwächst – bei festen Pixeln wäre die wellige Kante auf dem
    Beamer ein Strich.
  - **Die Fusszeile bricht um** (`flex-wrap`). Ohne das standen die drei Knöpfe auf einem
    375-px-Schirm nebeneinander von −45 bis 420: Der wichtigste, „Nächstes Wort", ragte links
    hinaus und war halb unerreichbar – und weil der Körper `overflow: hidden` hat, gab es nicht
    einmal eine Bildlaufleiste, die es verraten hätte.
