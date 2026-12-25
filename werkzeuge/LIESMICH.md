# werkzeuge/ – Zweitschriften der Testwerkzeuge

**Was hier liegt, LÄUFT NICHT.** Es ist die versionierte Sicherung von
Werkzeugen, die in `C:\Users\konra\latein-tests` zu Hause sind – und dieser
Ordner ist bewusst kein Repo, weil `node_modules` weder in die
OneDrive-Synchronisierung noch ins Repo gehört. Folge davon: Jede Reparatur
an einem dieser Werkzeuge lebt sonst nur auf einer einzigen Maschine.

Gelaufen wird deshalb weiter aus `latein-tests` – dort stehen `harness.js`
und die `test-*.js`, die diese Werkzeuge brauchen. Eine Kopie von hier aus
zu starten, findet nichts.

**Zwei Fassungen driften ab** – dagegen argumentiert das Projektbuch an einem
Dutzend Stellen. Hier wird es deshalb gemessen, nicht gehofft:
`welche-tests.js` vergleicht sich bei JEDEM Lauf mit seiner Zweitschrift und
meldet eine Abweichung samt dem Befehl, der sie richtet:

    node welche-tests.js --sichern

Danach im Projektordner committen – sonst überlebt die Reparatur nur lokal,
also genau das, wogegen dieser Ordner angelegt wurde.

| Datei | zu Hause in | wofür |
|---|---|---|
| `welche-tests.js` | `latein-tests/welche-tests.js` | welche Tests braucht diese Änderung? |

**Offen:** Die rund 45 `test-*.js` und ihre Gegenproben liegen weiterhin
ungesichert in `latein-tests`. Dieser Ordner sichert bisher ein einziges
Werkzeug – das ist ein Anfang, keine Lösung.
