/* nacharbeit.js - was offen ist, wird erst nachgearbeitet.
   ========================================================

   Entscheidung des Fachlehrers (Dezember 2026): "Bevor die falschen
   Antworten nicht wiederholt sind - und zwar in Form eines
   Multiplechoice-Quiz - kann keine neue Runde oder ein anderes Spiel
   gestartet werden. Die Kinder sollen spielen duerfen, aber das Lernen
   darf nicht in den Hintergrund treten."

   WARUM EIN EIGENES MODUL UND NICHT review.js: Dort liegt die Buchfuehrung
   EINER Runde, im Speicher, und der gemerkte Gegenstand ist fuer das Modul
   undurchsichtig - genau deshalb funktioniert es fuer zehn verschiedene
   Spiele. Hier geht es um etwas anderes: eine Schuld, die das Spiel
   UEBERLEBT, die im localStorage liegt und die jede Seite einloest. Zwei
   Dinge in einer Datei waeren zwei Lebensdauern in einer Datei.

   WARUM MULTIPLE CHOICE: Weil man damit immer fertig werden KANN. Ein
   Nachholfenster, aus dem jemand nicht herauskommt, weil er eine Form
   nicht weiss, waere eine Falle - und die Kinder haetten recht, sich
   darueber zu aergern. Drei Antworten sind immer zu schaffen.

   WARUM EINE ZEILE JE SPIEL: Die Sperre haengt an zwei Stellen, die es
   ohnehin schon gibt - dem Laden der Seite und LessonFilter.show. Kein
   Spiel muss etwas davon wissen. Dieselbe Ueberlegung wie bei der
   Vokabelzeit: Was sich mit einer Zeile je Spiel wieder ausbauen laesst,
   darf man ausprobieren. */

const LudiNacharbeit = (function () {
    'use strict';

    const SCHLUESSEL = 'ludi_nacharbeit';

    /* ---------- Speicher ---------- */

    function lesen() {
        try {
            const roh = localStorage.getItem(SCHLUESSEL);
            if (!roh) return null;
            const d = JSON.parse(roh);
            if (!d || !Array.isArray(d.fragen) || !d.fragen.length) return null;
            return d;
        } catch (e) { return null; }
    }

    function schreiben(d) {
        try {
            if (!d || !d.fragen || !d.fragen.length) localStorage.removeItem(SCHLUESSEL);
            else localStorage.setItem(SCHLUESSEL, JSON.stringify(d));
        } catch (e) { /* privates Fenster, geleerter Speicher - dann eben nicht */ }
    }

    /* ---------- Was ein Spiel hinterlegt ----------
       Eine Frage ist { aufgabe, wort, antworten: [...], richtig: idx }.
       `aufgabe` ist das, was verlangt war ("Ablativ Plural", "Bedeutung"),
       `wort` der Gegenstand. Beides darf leer sein; dann steht nur das
       eine da. Fragen ohne brauchbare Antworten werden verworfen - lieber
       keine Nacharbeit als eine, die niemand loesen kann. */
    function hinterlegen(spielId, titel, fragen) {
        const sauber = (fragen || []).filter(f =>
            f && Array.isArray(f.antworten) && f.antworten.length >= 2 &&
            typeof f.richtig === 'number' &&
            f.richtig >= 0 && f.richtig < f.antworten.length);
        if (!sauber.length) return 0;
        /* Zu einer bestehenden Schuld DAZU, nicht daneben: Es gibt immer
           nur eine offene Nacharbeit, sonst sammelt sich stillschweigend
           ein Stapel an, den niemand mehr abtraegt. */
        const alt = lesen();
        const zusammen = alt ? alt.fragen.concat(sauber) : sauber;
        schreiben({ spiel: spielId, titel: titel || '', zeit: Date.now(),
                    fragen: zusammen.slice(0, 40) });
        return sauber.length;
    }

    function offen() { const d = lesen(); return d ? d.fragen.length : 0; }
    function loeschen() { schreiben(null); }

    /* ---------- Das Quiz ---------- */

    let laeuftGerade = false;
    let wartend = [];

    function zeigen(fertig) {
        /* LAEUFT DAS QUIZ SCHON, WIRD DER RUECKRUF AUFGEHOBEN - NICHT
           SOFORT GERUFEN. Hier stand zuerst ein gemeinsames
           `if (!daten || laeuftGerade) { fertig(); }`, und damit war der
           Riegel offen: Wer auf der Seite hinter dem Quiz "Runde starten"
           antippte, bekam die Lektionsauswahl unter dem Quiz aufgeblendet.
           Gefunden hat das der Test, nicht das Lesen - er prueft, ob die
           Auswahl WIRKLICH aufgeht, nicht ob der Rueckruf feuert. */
        if (laeuftGerade) { if (fertig) wartend.push(fertig); return; }
        const daten = lesen();
        if (!daten) { if (fertig) fertig(); return; }
        laeuftGerade = true;

        /* Die Reihenfolge wird gemischt: Sonst verraet sie, welche Fragen
           zusammengehoerten. Dieselbe Ueberlegung wie in review.js. */
        let rest = daten.fragen.slice().sort(() => Math.random() - 0.5);
        const gesamt = rest.length;
        let erledigt = 0;

        const schicht = document.createElement('div');
        schicht.id = 'nacharbeit-schicht';
        schicht.innerHTML =
            '<div class="nacharbeit-blatt">' +
            '  <h2 class="nacharbeit-titel">Erst nacharbeiten</h2>' +
            '  <p class="nacharbeit-hinweis"></p>' +
            '  <div class="nacharbeit-frage">' +
            '    <p class="nacharbeit-aufgabe"></p>' +
            '    <p class="nacharbeit-wort"></p>' +
            '  </div>' +
            '  <div class="nacharbeit-antworten"></div>' +
            '  <p class="nacharbeit-loesung"></p>' +
            '</div>';
        document.body.appendChild(schicht);
        stileSetzen();

        const hinweis = schicht.querySelector('.nacharbeit-hinweis');
        const aufgabeEl = schicht.querySelector('.nacharbeit-aufgabe');
        const wortEl = schicht.querySelector('.nacharbeit-wort');
        const kasten = schicht.querySelector('.nacharbeit-antworten');
        const loesung = schicht.querySelector('.nacharbeit-loesung');

        function naechste() {
            if (!rest.length) {
                loeschen();
                schicht.remove();
                laeuftGerade = false;
                const nach = wartend;
                wartend = [];
                if (fertig) fertig();
                nach.forEach(f => f());
                return;
            }
            const f = rest[0];
            hinweis.innerText = (daten.titel ? daten.titel + ' – ' : '') +
                'noch ' + rest.length + ' von ' + gesamt;
            aufgabeEl.innerText = f.aufgabe || '';
            wortEl.innerText = f.wort || '';
            loesung.innerText = '';
            kasten.innerHTML = '';
            f.antworten.forEach((text, i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'nacharbeit-btn';
                b.innerText = text;
                b.addEventListener('click', () => antwort(i, f, b));
                kasten.appendChild(b);
            });
        }

        function antwort(i, f, knopf) {
            const knoepfe = kasten.querySelectorAll('button');
            knoepfe.forEach(k => { k.disabled = true; });
            if (i === f.richtig) {
                knopf.classList.add('richtig');
                rest.shift();
                erledigt++;
                setTimeout(naechste, 420);
            } else {
                knopf.classList.add('falsch');
                knoepfe[f.richtig].classList.add('richtig');
                loesung.innerText = 'Richtig ist: ' + f.antworten[f.richtig];
                /* ZURUECK IN DIE SCHLANGE, nicht uebersprungen. Eine Sperre,
                   die man durch Raten aufloest, ist keine. Mit drei
                   Antworten ist sie trotzdem immer zu schaffen - niemand
                   bleibt haengen. */
                rest.push(rest.shift());
                setTimeout(naechste, 1500);
            }
        }

        naechste();
    }

    /* ---------- Die Sperre ----------
       Zwei Stellen, die es ohnehin schon gibt: das Laden der Seite und
       LessonFilter.show, durch das JEDES Spiel seine Runde startet. Damit
       kostet die Sperre kein Spiel auch nur eine Zeile. */
    function sperren() {
        if (typeof LessonFilter !== 'undefined' && LessonFilter.show && !LessonFilter.__nacharbeit) {
            const echt = LessonFilter.show;
            LessonFilter.show = function () {
                const args = arguments;
                if (offen()) { zeigen(function () { echt.apply(null, args); }); return; }
                return echt.apply(null, args);
            };
            LessonFilter.__nacharbeit = true;
        }
        if (offen()) zeigen(null);
    }

    /* ---------- Aussehen ----------
       Als Stilblock im Modul, nicht in theme.css: Die Nacharbeit ist EIN
       Ding mit EINEM Aussehen, und wer sie ausbaut, soll nicht in einer
       gemeinsamen Datei nach Resten suchen muessen. */
    function stileSetzen() {
        if (document.getElementById('nacharbeit-stil')) return;
        const s = document.createElement('style');
        s.id = 'nacharbeit-stil';
        s.textContent =
        '#nacharbeit-schicht{position:fixed;inset:0;z-index:100000;display:flex;' +
        'align-items:center;justify-content:center;justify-content:safe center;' +
        'overflow-y:auto;padding:20px;box-sizing:border-box;' +
        'background:rgba(43,33,24,0.92);font-family:inherit;}' +
        '.nacharbeit-blatt{max-width:620px;width:100%;text-align:center;' +
        'background:#f0e2c6;border-radius:14px;padding:26px 22px;' +
        'box-shadow:0 10px 40px rgba(0,0,0,0.5);}' +
        /* GEMESSEN, nicht geschaetzt (die drei Zahlen, die hier zuerst
           standen, waren zwei zu niedrig und eine zufaellig richtig):
             Text #33281c auf Blatt #f0e2c6      11,22
             Titel #9b2d26 auf Blatt              5,86
             Hinweis #5a4a36 auf Blatt            6,65
             Knopf in Ruhe #33281c auf #fcf3e2   13,04
             weiss auf richtig #1f7a4c            5,32
             weiss auf falsch #9b2d26             7,51
             Blatt gegen den Schleier #2b2118    12,30
           Alle ueber den 4,5 fuer Text. */
        '.nacharbeit-titel{margin:0 0 4px;color:#9b2d26;font-size:clamp(21px,4.4vw,30px);}' +
        '.nacharbeit-hinweis{margin:0 0 18px;color:#5a4a36;font-size:clamp(13px,2.6vw,17px);}' +
        '.nacharbeit-frage{margin:0 0 18px;}' +
        '.nacharbeit-aufgabe{margin:0 0 2px;color:#9b2d26;font-weight:700;' +
        'letter-spacing:0.08em;text-transform:uppercase;font-size:clamp(13px,2.8vw,20px);}' +
        '.nacharbeit-aufgabe:empty{display:none;}' +
        '.nacharbeit-wort{margin:0;color:#33281c;font-weight:700;' +
        'font-size:clamp(22px,5vw,38px);line-height:1.1;}' +
        '.nacharbeit-wort:empty{display:none;}' +
        '.nacharbeit-antworten{display:grid;gap:10px;}' +
        '.nacharbeit-btn{font-family:inherit;font-weight:700;cursor:pointer;' +
        'font-size:clamp(15px,3vw,22px);padding:13px 10px;border-radius:9px;' +
        'border:2px solid #c3ab85;background:#fcf3e2;color:#33281c;}' +
        '.nacharbeit-btn:disabled{cursor:default;}' +
        /* kontrast-ok: siehe die gemessene Tabelle oben. */
        '.nacharbeit-btn.richtig{background:#1f7a4c;border-color:#1f7a4c;color:#fff;}' +
        '.nacharbeit-btn.falsch{background:#9b2d26;border-color:#9b2d26;color:#fff;}' +
        '.nacharbeit-loesung{min-height:1.3em;margin:12px 0 0;color:#5a4a36;' +
        'font-size:clamp(13px,2.6vw,17px);}';
        document.head.appendChild(s);
    }

    /* Beim Laden sperren - aber erst, wenn das DOM steht. */
    if (typeof document !== 'undefined') {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', sperren);
        } else {
            sperren();
        }
    }

    return {
        hinterlegen: hinterlegen,
        offen: offen,
        loeschen: loeschen,
        zeigen: zeigen,
        sperren: sperren,
        SCHLUESSEL: SCHLUESSEL
    };
})();

// Auch unter Node erreichbar, damit die Tests es ohne Browser pruefen koennen.
if (typeof module !== 'undefined' && module.exports) module.exports = LudiNacharbeit;
