/* fragen.js - der Fragenbauer.
   Einbinden NACH vocabulary.js, nounEngine.js, verbEngine.js, formen.js und
   bedeutung.js:
   <script src="fragen.js"><\/script>

   EINE FRAGE, N KURZE ANTWORTEN - UND DAS SPIEL MUSS NICHT WISSEN, WELCHER
   ART SIE IST. Dasselbe Prinzip wie in review.js: Dort ist der gemerkte
   Gegenstand fuer das Modul undurchsichtig, hier ist die Fragenart fuer das
   Spiel undurchsichtig. Ein Laufspiel mit drei Spuren und ein Sprungspiel
   mit vier Plattformen bekommen damit denselben Stoff, ohne dass einer von
   beiden etwas ueber Deklinationen wissen muss.

   WARUM DIE FORM DIE ANTWORT IST UND NICHT DIE FRAGE.
   Das Kastell fragt andersherum: Es zeigt "patribus" und laesst die
   Bezeichnung waehlen. Auf einer schmalen Flaeche geht das nicht - gemessen
   (latein-tests/probe-issa-fragetypen.js) sind die Bezeichnungen der
   Verbformen im Median 28 Zeichen lang und zu 100 % laenger als zwoelf,
   waehrend die Formen selbst bei 7 bis 9 Zeichen liegen, also kuerzer als
   die Bedeutungen, die heute schon auf Issas Plattformen stehen. Also:
   Bezeichnung oben in die Anzeige, Form auf den Knopf. Nebenbei ist das
   die produktive Richtung - Formen BILDEN statt Formen benennen -, und die
   fehlt der Arena bisher fast ganz.

   DIE LAENGE ENTSCHEIDET NICHT (siehe formen.js).
   Zwei Antworten, die sich nur in einem Makron unterscheiden, darf es nie
   geben - "statua" und "statuā" sind auf einem Knopf dasselbe Bild, und
   eine davon waere falsch gewertet. Gruppiert wird deshalb nach dem
   SCHRIFTBILD; angezeigt wird die Form mit ihren Laengen, wie in Pronomina
   (dort ist die Form die Antwort, nicht der verdeckte Hinweis - anders als
   in Scrinium, wo die Laenge genau der Hinweis waere, den es zu entfernen
   gilt).

   DIE ARTEN ROTIEREN, SIE WUERFELN NICHT.
   Der Vorrat ist schief: Bis L20 tragen 577 Woerter eine Bedeutungsfrage,
   aber nur 177 eine Nomenform. Rein gewuerfelt kaeme ein Lauf aus fast
   lauter Bedeutungsfragen heraus - derselbe Befund, an dem die Vokabelzeit
   ihren festen Takt bekommen hat, und dieselbe Loesung wie in ViaRomanas
   Ablativmodus ("reihum statt Zufall"). */
const LudiFragen = (function () {
    'use strict';

    const ARTEN = ['bedeutung', 'nomenform', 'verbform', 'stammform'];

    /* Wie oft wird fuer EINE Art ein anderes Wort probiert, bevor die Art
       als heute untauglich gilt? Genug, um einen zufaelligen Fehlgriff
       abzufangen, wenig genug, um bei einem wirklich leeren Topf nicht zu
       haengen. */
    const VERSUCHE = 25;

    /* ---------- Werkzeug ---------- */

    /* Die erste Bedeutungsangabe, abgeschnitten vor Komma, Semikolon und
       Klammer - genau wie im Bingo: "arbeiten, sich bemühen; (+ Abl.) an
       etwas leiden" passt auf keinen Knopf, "arbeiten" schon. */
    function kurz(text) {
        return String(text || '').split(/[,;(]/)[0].trim();
    }

    function mischen(a) {
        const b = a.slice();
        for (let i = b.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [b[i], b[j]] = [b[j], b[i]];
        }
        return b;
    }

    function schriftbild(s) {
        return LudiFormen.ohneLaengen(String(s)).toLowerCase();
    }

    /* Darf diese Stammform schon gefragt werden? Das Muster steht so in
       Principia und im Duell: Die Form kann SPAETER drankommen als das Wort
       selbst, und dann sagt perfectLesson/pppLesson, wann. */
    function stammformBekannt(v, maxLektion) {
        return !!v.perfect && (v.perfectLesson || v.lesson) <= maxLektion;
    }

    /* Ein Wort ziehen. Standard ist der Vokabelkasten - was noch nicht
       sitzt, kommt oefter dran. `ohneKasten` ist fuer Spiele an einem
       GETEILTEN Geraet gedacht: Dort gehoert der Kasten niemandem, und ihn
       zu lesen hiesse, die Auswahl nach dem Wissensstand einer dritten
       Person zu richten (siehe das Duell). */
    function ziehe(z, topf) {
        if (!topf.length) return null;
        if (z.ohneKasten && LudiProgress.zieheOhneKasten) {
            return LudiProgress.zieheOhneKasten(topf) || topf[0];
        }
        return LudiProgress.weightedPick(topf) || topf[0];
    }

    /* Passt die Antwort auf einen Knopf? `maxZeichen` ist bewusst eine
       Vorgabe des SPIELS, nicht des Moduls - ein Tor mit drei Spuren hat
       andere Masse als vier Plattformen. */
    function zuLang(z, text) {
        return z.maxZeichen > 0 && String(text).length > z.maxZeichen;
    }

    /* Aus einer Liste von Kandidatentexten so viele waehlen, dass keine
       zwei dasselbe Schriftbild tragen und keiner wie die richtige Antwort
       aussieht. Gibt WENIGER zurueck, wenn nicht genug zusammenkommen -
       nie aufgefuellt. Der Aufrufer nimmt dann ein anderes Wort; genau so
       haelt es bedeutung.js auch. */
    function saubereFalsche(z, richtig, kandidaten, anzahl) {
        const gesehen = new Set([schriftbild(richtig)]);
        const raus = [];
        for (const k of mischen(kandidaten)) {
            if (raus.length >= anzahl) break;
            if (!k || zuLang(z, k)) continue;
            const s = schriftbild(k);
            if (gesehen.has(s)) continue;
            gesehen.add(s);
            raus.push(k);
        }
        return raus;
    }

    /* ---------- Die vier Arten ----------
       Jede liefert { anzeige, zusatz, richtig, falsche[], kategorie } oder
       null. Das Zusammensetzen zur fertigen Frage passiert einmal unten. */

    function baueBedeutung(z, wort) {
        const richtig = kurz(LudiBedeutung.fuer(wort, z.maxLektion));
        if (!richtig || zuLang(z, richtig)) return null;
        /* waehleFalsche traegt die ganze Sorgfalt: Wortart zuerst, Oeffnung
           auf den bekannten Wortschatz bei zu wenigen Artgenossen, ein
           Platz der gewaehlten Lektion reserviert - und vor allem die
           Pruefung, dass keine "falsche" Antwort in Wahrheit richtig ist
           (canere/singen). Der fuenfte Parameter ist eine FUNKTION, kein
           Schalter; mit `true` wirft es. */
        const falsche = LudiBedeutung.waehleFalsche(
            wort, z.pool, z.maxLektion, z.antworten - 1,
            v => kurz(LudiBedeutung.fuer(v, z.maxLektion)));
        if (!falsche || falsche.length < z.antworten - 1) return null;
        const sauber = saubereFalsche(z, richtig, falsche, z.antworten - 1);
        if (sauber.length < z.antworten - 1) return null;
        /* `zusatz` stand hier LEER - bei der Bedeutungsfrage sah man also
           nur ein lateinisches Wort und drei Antworten, ohne dass irgendwo
           stand, was verlangt ist. Zwischen Formfragen gemischt ist das
           eine Zumutung: Die Art wechselt, die Aufgabe nicht sichtbar.
           Aus dem Unterricht gemeldet (November 2026). */
        return {
            anzeige: wort.latin, zusatz: 'Bedeutung',
            richtig, falsche: sauber,
            kategorie: LudiFormen.KATEGORIE_WORTART[wort.type] || null
        };
    }

    /* Nomen- und Verbform bilden: Die drei Antworten kommen aus DEMSELBEN
       Paradigma. Das macht die Frage diagnostisch - wer "patribus" von
       "patrum" unterscheiden kann, kann die Deklination; eine Form aus
       einem fremden Wort waere nur ein Vokabeltest. */
    function baueForm(z, wort, art) {
        let slots;
        try {
            slots = art === 'nomenform'
                ? LudiFormen.nomenSlots(wort, z.maxLektion)
                : LudiFormen.verbSlots(wort, z.maxLektion);
        } catch (e) { return null; }
        if (!slots || !slots.length) return null;

        /* Nach SCHRIFTBILD gruppieren, nicht nach Form: Sonst stuenden
           "statua" und "statuā" als zwei Antworten nebeneinander. */
        const nach = new Map();
        slots.forEach(s => {
            if (!s.form || zuLang(z, s.form)) return;
            const b = schriftbild(s.form);
            if (!nach.has(b)) nach.set(b, []);
            nach.get(b).push(s);
        });
        if (nach.size < z.antworten) return null;

        const bilder = mischen([...nach.keys()]);
        const zielBild = bilder[0];
        const gruppe = nach.get(zielBild);
        const ziel = gruppe[Math.floor(Math.random() * gruppe.length)];

        const falsche = bilder.slice(1, z.antworten)
            .map(b => nach.get(b)[0].form);
        if (falsche.length < z.antworten - 1) return null;

        return {
            anzeige: wort.latin, zusatz: ziel.label,
            richtig: ziel.form, falsche,
            kategorie: LudiFormen.kategorieFuerSlot(ziel)
        };
    }

    /* Stammform: "amāre — Perfekt" -> "amāvī". Die falschen Antworten sind
       Perfektformen ANDERER Verben, bevorzugt aus derselben Konjugation -
       sonst verraet schon die Endung, welche gemeint ist. */
    function baueStammform(z, wort) {
        if (!stammformBekannt(wort, z.maxLektion)) return null;
        const richtig = kurz(wort.perfect);
        if (!richtig || zuLang(z, richtig)) return null;

        const andere = z.pool.filter(v =>
            v !== wort && v.latin !== wort.latin && stammformBekannt(v, z.maxLektion));
        const nah = andere.filter(v => v.gram_class === wort.gram_class);

        let falsche = saubereFalsche(z, richtig, nah.map(v => kurz(v.perfect)), z.antworten - 1);
        if (falsche.length < z.antworten - 1) {
            falsche = saubereFalsche(z, richtig, andere.map(v => kurz(v.perfect)), z.antworten - 1);
        }
        if (falsche.length < z.antworten - 1) return null;

        /* „Perfekt" allein ist ungenau - gefragt ist die 1. Person
           Singular (dare -> dedī), nicht irgendeine Perfektform. Aus dem
           Unterricht gemeldet (November 2026). Geschrieben wird es wie die
           Verbform-Labels, damit beide Fragearten gleich zu lesen sind.
           Die KATEGORIE bleibt 'Perfekt': Sie ist die Trophaeen-Kennung,
           und die darf sich nicht mit der Beschriftung aendern. */
        return {
            anzeige: wort.latin, zusatz: 'Perfekt, 1. Person Singular',
            richtig, falsche, kategorie: 'Perfekt'
        };
    }

    /* Welche Woerter kommen fuer eine Art ueberhaupt in Frage? Nur eine
       Vorauswahl - ob sich wirklich eine Frage bauen laesst, zeigt erst
       der Versuch. */
    function topfFuer(z, art) {
        if (art === 'nomenform') return z.pool.filter(v => v.type === 'noun');
        if (art === 'verbform') return z.pool.filter(v => v.type === 'verb');
        if (art === 'stammform') return z.pool.filter(v => stammformBekannt(v, z.maxLektion));
        return z.pool;
    }

    function baueArt(z, art, wort) {
        if (art === 'bedeutung') return baueBedeutung(z, wort);
        if (art === 'stammform') return baueStammform(z, wort);
        return baueForm(z, wort, art);
    }

    /* ---------- Die Schnittstelle ---------- */

    /* Welche Arten traegt diese Lektionsauswahl? VOR dem Start fragen, nicht
       mitten im Lauf - dasselbe Muster wie startDefense() im Kastell. In
       Lektion 1 gibt es nur Nom./Akk. Sg. und die 3. Person Singular, also
       keine drei unterscheidbaren Formen; die Konnektoren-Stufe traegt gar
       keine Formen. Wer das nicht vorher prueft, steht mittendrin. */
    function verfuegbareArten(pool, maxLektion, antworten) {
        const z = zustand({ pool, maxLektion, antworten: antworten || 3 });
        return ARTEN.filter(art => {
            const topf = topfFuer(z, art);
            for (let i = 0; i < Math.min(topf.length, 40); i++) {
                if (baueArt(z, art, topf[i])) return true;
            }
            return false;
        });
    }

    function zustand(opt) {
        return {
            pool: opt.pool || [],
            maxLektion: opt.maxLektion || 0,
            antworten: opt.antworten || 3,
            maxZeichen: opt.maxZeichen || 0,
            ohneKasten: !!opt.ohneKasten,
            arten: [], reihe: [], zeiger: 0
        };
    }

    /** Eine neue Fragenquelle. Rueckgabe wird bei jedem Aufruf wieder
        hereingereicht - wie LudiReview.neu(). */
    function neu(opt) {
        const z = zustand(opt);
        const gewuenscht = opt.arten && opt.arten.length ? opt.arten : ARTEN;
        z.arten = verfuegbareArten(z.pool, z.maxLektion, z.antworten)
            .filter(a => gewuenscht.indexOf(a) !== -1);
        z.reihe = mischen(z.arten);
        return z;
    }

    /** Die naechste Frage - oder null, wenn die Auswahl gar nichts hergibt.
        Schlaegt eine Art bei VERSUCHE Woertern fehl, rueckt die Rotation
        weiter, statt aufzugeben: Ein voruebergehend leerer Topf (etwa ein
        Nomen ohne vier unterscheidbare Formen) darf den Lauf nicht beenden. */
    function naechste(z) {
        if (!z.reihe.length) return null;
        for (let runde = 0; runde < z.reihe.length; runde++) {
            const art = z.reihe[z.zeiger % z.reihe.length];
            z.zeiger++;
            const topf = topfFuer(z, art);
            for (let i = 0; i < VERSUCHE && topf.length; i++) {
                const wort = ziehe(z, topf);
                if (!wort) break;
                const roh = baueArt(z, art, wort);
                if (!roh) continue;
                const alle = mischen([roh.richtig].concat(roh.falsche));
                return {
                    art,
                    wort,
                    anzeige: roh.anzeige,
                    zusatz: roh.zusatz,
                    antworten: alle,
                    richtig: alle.indexOf(roh.richtig),
                    kategorie: roh.kategorie
                };
            }
        }
        return null;
    }

    return { neu, naechste, verfuegbareArten, ARTEN };
})();

// Auch unter Node erreichbar, damit die Tests es ohne Browser prüfen können.
if (typeof module !== 'undefined' && module.exports) module.exports = LudiFragen;
