/* welche-tests.js - welche Tests braucht diese Änderung?
   ======================================================

   Dezember 2026, aus dem Ferien-Review. Der Gesamtlauf dauert Minuten und
   kostet Tokens; eine Änderung an `vocabulary.js` braucht aber nicht
   `test-silentium.js`. Dieses Werkzeug sagt, was wirklich dranhängt.

   DIE ZUORDNUNG WIRD ABGELEITET, NICHT HINGESCHRIEBEN. Eine Liste von Hand
   wäre genau die Sorte zweiter Liste, die im Projektbuch an einem Dutzend
   Stellen abdriftet - `test-caesar.js` mit seiner festen 42, `test-start.js`
   mit seiner Schleife bis 42, die doppelte Suche in `test-achievements.js`.
   Abgeleitet wird aus dem, was ein Test wirklich lädt:

     loadSpiel('X.html')   -> X.html UND alles, was X per <script src> einbindet
     loadScripts([...])    -> genau diese Dateien
     readSource('X')       -> X
     readdirSync(PROJ)     -> der Test sieht ALLE Seiten an: Querschnitt

   ES WIRD IM ZWEIFEL ZU VIEL GENANNT, nie zu wenig. Ein Test, der keine
   Projektdatei nennt, gilt als Querschnitt und läuft immer mit - lieber ein
   Test zu viel als ein Befund, den niemand sieht.

   Aufruf (PowerShell):
     node welche-tests.js                 # geänderte Dateien aus git holen
     node welche-tests.js Kastell.html    # Dateien selbst nennen
     node welche-tests.js --lauf          # gleich ausführen
     node welche-tests.js --karte         # die ganze Zuordnung zeigen
     node welche-tests.js --sichern       # Zweitschrift in werkzeuge/ auffrischen
*/

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { PROJ } = require('./harness');

const HIER = __dirname;

/* ---------- 1. Was bindet jede Spielseite ein? ---------- */
function einbindungen(datei) {
    const p = path.join(PROJ, datei);
    if (!fs.existsSync(p)) return [];
    const t = fs.readFileSync(p, 'utf8');
    const raus = [];
    const re = /<script src="([^"]+)"><\/script>/g;
    let m;
    while ((m = re.exec(t))) if (fs.existsSync(path.join(PROJ, m[1]))) raus.push(m[1]);
    /* theme.css zählt mit: wer daran dreht, ändert jede Seite, die es lädt. */
    if (/<link[^>]+theme\.css/.test(t)) raus.push('theme.css');
    return raus;
}

/* ---------- 2. Woran hängt jeder Test? ---------- */
function abhaengigkeiten(testdatei) {
    const t = fs.readFileSync(path.join(HIER, testdatei), 'utf8');
    const direkt = new Set();

    /* Der Test sieht ALLE Seiten an - dann hängt er an jeder Änderung. */
    const querschnitt = /readdirSync\s*\(\s*PROJ/.test(t);

    let m;
    const reSpiel = /loadSpiel\(\s*['"]([^'"]+)['"]/g;
    while ((m = reSpiel.exec(t))) direkt.add(m[1]);

    const reScripts = /loadScripts\(\s*\[([^\]]*)\]/g;
    while ((m = reScripts.exec(t))) {
        (m[1].match(/['"]([^'"]+)['"]/g) || [])
            .forEach(s => direkt.add(s.replace(/['"]/g, '')));
    }

    /* readSource('X') und readFileSync(path.join(PROJ, 'X')) */
    const reDatei = /['"]([A-Za-z][A-Za-z0-9_]*\.(?:html|js|css))['"]/g;
    while ((m = reDatei.exec(t))) {
        if (fs.existsSync(path.join(PROJ, m[1]))) direkt.add(m[1]);
    }

    /* Transitiv: eine Seite zieht ihre Module mit. */
    const alle = new Set(direkt);
    direkt.forEach(d => { if (/\.html$/.test(d)) einbindungen(d).forEach(e => alle.add(e)); });

    return { querschnitt, dateien: alle };
}

const TESTS = fs.readdirSync(HIER).filter(f => /^test-.*\.js$/.test(f)).sort();
const KARTE = {};
TESTS.forEach(t => { KARTE[t] = abhaengigkeiten(t); });

/* Ein Test, der gar keine Projektdatei nennt, gilt als Querschnitt:
   lieber mitlaufen lassen als einen Befund verlieren. */
TESTS.forEach(t => { if (!KARTE[t].dateien.size) KARTE[t].querschnitt = true; });

/* ---------- 3. Was hat sich geändert? ---------- */
const argv = process.argv.slice(2);
const lauf = argv.includes('--lauf');
const karteZeigen = argv.includes('--karte');
const genannt = argv.filter(a => !a.startsWith('--'));

/* ---------- DIE VERSIONIERTE ZWEITSCHRIFT ---------- */
/* Dieser Ordner ist KEIN Repo (bewusst: node_modules gehoert nicht in die
   Synchronisierung). Damit lebt jede Reparatur an diesem Werkzeug nur auf
   dieser einen Maschine. Die Zweitschrift liegt deshalb im Projekt unter
   werkzeuge/ und wird mitgepusht.

   ZWEI FASSUNGEN DRIFTEN AB - dagegen argumentiert das Projektbuch an einem
   Dutzend Stellen, und hier gilt es genauso. Also wird nicht gehofft, sondern
   gemessen: Bei jedem Lauf wird verglichen; weichen sie ab, sagt es das und
   nennt den Befehl, der es richtet. Ein Hinweis ohne Handgriff daneben wird
   ueberlesen.
   Gelaufen wird aus DIESER Datei - die Zweitschrift ist Sicherung, nicht
   Quelle: Sie findet ihre harness.js und die test-*.js hier nicht. */
const ZWEITSCHRIFT = path.join(PROJ, 'werkzeuge', 'welche-tests.js');
const ohneCR = t => t.replace(/\r\n/g, '\n');

if (argv.includes('--sichern')) {
    fs.mkdirSync(path.dirname(ZWEITSCHRIFT), { recursive: true });
    fs.copyFileSync(__filename, ZWEITSCHRIFT);
    console.log('Zweitschrift aufgefrischt: ' + ZWEITSCHRIFT);
    console.log('Noch im Projektordner committen, sonst ueberlebt sie nur lokal.');
    process.exit(0);
}

try {
    if (ohneCR(fs.readFileSync(ZWEITSCHRIFT, 'utf8')) !== ohneCR(fs.readFileSync(__filename, 'utf8'))) {
        console.log('⚠ Die Zweitschrift in werkzeuge/ weicht ab - sie ueberlebt diese Maschine,');
        console.log('  diese Datei nicht.  Auffrischen:  node welche-tests.js --sichern\n');
    }
} catch (e) {
    console.log('⚠ Keine Zweitschrift in werkzeuge/ - dieses Werkzeug liegt nur hier.');
    console.log('  Anlegen:  node welche-tests.js --sichern\n');
}

function ausGit() {
    try {
        const roh = execFileSync('git', ['status', '--porcelain'],
            { cwd: PROJ, encoding: 'utf8' });
        return roh.split('\n').map(z => z.slice(3).trim()).filter(Boolean)
                  .map(z => z.split(' -> ').pop());
    } catch (e) { return []; }
}

if (karteZeigen) {
    console.log('=== Woran jeder Test hängt ===\n');
    TESTS.forEach(t => {
        const k = KARTE[t];
        console.log('  ' + t.padEnd(26) +
            (k.querschnitt ? 'QUERSCHNITT (läuft immer)'
                           : [...k.dateien].sort().join(', ').slice(0, 90)));
    });
    process.exit(0);
}

/* Der Basisname, LEER GEFILTERT. `git status --porcelain` meldet einen
   ganz neuen Ordner als `?? doku/` - mit Schrägstrich am Ende. Daraus
   machte `split('/').pop()` eine leere Zeichenkette, und die Selbstprobe
   meldete dann „Kein einziger Test nennt: " mit leerem Dateinamen.
   Gemeldet aus der Buch-Sitzung, am Tag, an dem doku/ entstand. */
const geaendert = (genannt.length ? genannt : ausGit())
    .map(f => f.replace(/\\/g, '/').replace(/\/$/, '').split('/').pop())
    .filter(Boolean);

if (!geaendert.length) {
    console.log('Nichts geändert (git meldet einen sauberen Arbeitsbaum).');
    console.log('Dateien selbst nennen:  node welche-tests.js Kastell.html');
    process.exit(0);
}

console.log('Geändert: ' + geaendert.join(', ') + '\n');

/* Eine geänderte Testdatei läuft selbst mit. */
const eigene = geaendert.filter(f => /^(test|gegenprobe|probe)-.*\.js$/.test(f));

const quer = TESTS.filter(t => KARTE[t].querschnitt);
const betroffen = TESTS.filter(t => !KARTE[t].querschnitt &&
    geaendert.some(g => KARTE[t].dateien.has(g)));

/* DIE SELBSTPROBE: Eine geänderte Projektdatei, die KEIN Test nennt, ist
   ein Befund - entweder fehlt ein Test, oder die Datei heisst anders als
   gedacht. Ein Werkzeug, das dann stillschweigend nichts meldet, sieht aus
   wie eines, das alles im Griff hat. */
/* NUR ECHTE DATEIEN, UND NUR SOLCHE, DIE EIN TEST ÜBERHAUPT LADEN KANN.
   Hier steckten zwei Löcher, beide am Tag von doku/ gefunden - das erste als
   Symptom (die leere Zeichenkette oben), das zweite dahinter:
     - `fs.existsSync` ist AUCH FÜR EINEN ORDNER wahr. `?? doku/` kam damit als
       Projektdatei an; nach dem Abschneiden des Schrägstrichs lautete die
       Warnung dann „Kein einziger Test nennt: doku".
     - Das Projektbuch ist PROSA. Kein Test liest es - nachgesehen, nicht
       vermutet: Die fünf Treffer von `CLAUDE.md` in test-*.js stehen alle in
       Kommentaren. Jede Änderung am Buch hätte eine Warnung erzeugt, und seit
       der Aufteilung wird daran oft geändert.
   Eine Warnung, die bei etwas anschlägt, wofür es per Definition keinen Test
   gibt, erzieht dazu, Warnungen zu überlesen - und ausgerechnet DIESE Warnung
   zeigt die Lücke, die man nicht übersehen darf. Die Gegenprobe gehört dazu:
   `theme.css` muss weiterhin anschlagen (Code, den der Gesamtlauf nicht prüft,
   weil `pruefe-theme.js` nicht `test-*.js` heisst). */
const istDatei = f => {
    try { return fs.statSync(path.join(PROJ, f)).isFile(); } catch (e) { return false; }
};
const PROSA = /\.md$/;          // CLAUDE.md und doku/ - Begründungen, kein Prüfgegenstand
const projektDateien = geaendert.filter(f =>
    istDatei(f) && !PROSA.test(f) && !/^(test|gegenprobe|probe)-/.test(f));
const ohneTest = projektDateien.filter(f =>
    !TESTS.some(t => KARTE[t].dateien.has(f)));

const auswahl = [...new Set(quer.concat(betroffen))].sort();

console.log('Querschnitt (laufen immer):');
quer.forEach(t => console.log('   ' + t));
console.log('\nWegen der geänderten Dateien:');
if (betroffen.length) betroffen.forEach(t =>
    console.log('   ' + t.padEnd(26) + '← ' +
        geaendert.filter(g => KARTE[t].dateien.has(g)).join(', ')));
else console.log('   (keine zusätzlichen)');

if (ohneTest.length) {
    console.log('\n⚠ Kein einziger Test nennt: ' + ohneTest.join(', '));
    console.log('  Entweder fehlt dort ein Test, oder sie wird nur indirekt geladen.');
}
if (eigene.length) console.log('\nSelbst geändert: ' + eigene.join(', '));

console.log('\n' + auswahl.length + ' von ' + TESTS.length + ' Tests' +
            '  (' + Math.round(100 - auswahl.length / TESTS.length * 100) + ' % gespart)');

/* Bei vielen Tests ist die Befehlszeile unbrauchbar lang - dann lieber
   `--lauf`. Die Grenze ist nicht gesetzt, sondern bemessen: Eine Zeile aus
   zwölf `node test-x.js` passt noch in ein PowerShell-Fenster, mehr nicht. */
const starten = auswahl.concat(eigene.filter(e => !auswahl.includes(e)));
if (starten.length > 12) {
    console.log('\nZu viele für eine Zeile - so läuft es:\n  node welche-tests.js' +
                (genannt.length ? ' ' + genannt.join(' ') : '') + ' --lauf');
} else {
    console.log('\nPowerShell:\n  ' + starten.map(t => 'node ' + t).join('; '));
}

if (lauf) {
    console.log('\n=== Lauf ===');
    let rot = 0;
    auswahl.concat(eigene.filter(e => !auswahl.includes(e))).forEach(t => {
        process.stdout.write('  ' + t.padEnd(26));
        try {
            execFileSync(process.execPath, [t], { cwd: HIER, stdio: ['ignore', 'pipe', 'pipe'] });
            console.log('grün');
        } catch (e) { console.log('ROT'); rot++; }
    });
    console.log('\n' + (rot ? '✗ ' + rot + ' rot' : '✓ alles grün'));
    process.exit(rot ? 1 : 0);
}
