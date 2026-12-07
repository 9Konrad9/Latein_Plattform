/* test-review-dezember.js - Proben zu den Korrekturen aus dem Code-Review
   vom Dezember 2026. Jede Probe stellt den gemeldeten Fehler nach und
   prüft, dass er weg ist.

   Aufruf (Chromium und Playwright müssen installiert sein):
       node tests/test-review-dezember.js

   Die Seiten werden direkt als Datei geöffnet, ohne Server. Jede Probe
   bekommt einen frischen Browserkontext, also einen leeren localStorage. */

const path = require('path');
const { chromium } = require('playwright');

const WURZEL = path.resolve(__dirname, '..');
const url = datei => 'file://' + path.join(WURZEL, datei);

const proben = [];
function probe(name, fn) { proben.push({ name, fn }); }

async function oeffne(browser, datei, optionen) {
    const ctx = await browser.newContext(optionen || {});
    const page = await ctx.newPage();
    const fehler = [];
    page.on('pageerror', e => fehler.push(e.message));
    page.on('dialog', d => d.dismiss());
    await page.goto(url(datei));
    await page.waitForTimeout(300);
    return { ctx, page, fehler };
}

/* ---------- K1 Duell: richtige Antwort nicht doppelt ---------- */
probe('Duell: Genitiv-Frage zeigt die richtige Antwort nur einmal (pīrāta, poēta, diēs)', async b => {
    const { ctx, page } = await oeffne(b, 'Duell.html');
    const doppelt = await page.evaluate(() => {
        const lemmata = ['pīrāta', 'poēta', 'diēs'];
        activePool = globalVocabularyPool.filter(v => lemmata.includes(v.latin));
        maxSelectedLesson = 43;
        let gefunden = [];
        for (let i = 0; i < 150; i++) {
            nextRound();
            const texte = [0, 1, 2, 3].map(k => document.getElementById('p1-opt' + k).innerText);
            if (new Set(texte).size !== texte.length) gefunden.push(texte.join(' | '));
            clearInterval(countdownInterval);
        }
        return gefunden;
    });
    await ctx.close();
    if (doppelt.length) throw new Error('doppelte Knöpfe: ' + doppelt[0]);
});

/* ---------- K2 Bomba: kein sinngleicher Ablenker ---------- */
probe('Bomba: Ablenker sind dem Sinn nach nie auch richtig (beide Richtungen)', async b => {
    const { ctx, page } = await oeffne(b, 'Bomba.html');
    const verstoss = await page.evaluate(() => {
        const kern = ['vocāre', 'clāmāre', 'canere', 'cantāre'];
        aktiverPool = globalVocabularyPool.filter(v =>
            v.type === 'verb' && (kern.includes(v.latin) || v.lesson <= 3));
        maxLektion = 43;
        laeuft = true;
        for (const r of ['lat', 'de']) {
            richtung = r;
            for (let i = 0; i < 300; i++) {
                naechsteKarte();
                const texte = [...document.querySelectorAll('.antwort-btn')].map(x => x.textContent);
                for (const t of texte) {
                    if (t === richtigeAntwort) continue;
                    const quelle = aktiverPool.filter(e => loesungsSeite(e) === t);
                    const schlecht = quelle.find(e => LudiBedeutung.kollidiert(aktuell, e));
                    if (schlecht) return r + ': ' + aktuell.latin + ' neben ' + schlecht.latin;
                }
            }
        }
        laeuft = false;
        return null;
    });
    await ctx.close();
    if (verstoss) throw new Error(verstoss);
});

/* ---------- K3 Circus: Kartenlösung mit Lektüre-Bedeutung ---------- */
probe('Circus Kartenmodus: Lösung zeigt die Caesar-Bedeutung von contendere', async b => {
    const { ctx, page } = await oeffne(b, 'CircusV.html');
    const r = await page.evaluate(() => {
        currentVocabItem = globalVocabularyPool.find(v => v.latin === 'contendere');
        maxSelectedLesson = 36;
        deckeAuf();
        return { gezeigt: document.querySelector('.karten-loesung').textContent,
                 soll: LudiBedeutung.fuer(currentVocabItem, 36), roh: currentVocabItem.meaning };
    });
    await ctx.close();
    if (r.gezeigt !== r.soll || r.soll === r.roh) throw new Error(JSON.stringify(r));
});

/* ---------- K5 Trophäen-Popup ---------- */
probe('Popup: Stufen 5-7 haben ein Bild, Ehrentitel zeigt kein "null"', async b => {
    const { ctx, page } = await oeffne(b, 'CircusV.html');
    const r = await page.evaluate(() => {
        const toasts = () => [...document.querySelectorAll('.achievement-toast')];
        AchievementToast.show([{ tier: 6, tierName: 'Purpur', icon: '🔥', title: 'X', threshold: 200, unit: 'Antworten' }]);
        const bild = toasts().pop().querySelector('img').getAttribute('src');
        return { bild };
    });
    await page.waitForTimeout(6000);   // erstes Popup abwarten
    const t = await page.evaluate(() => {
        AchievementToast.show([{ id: 'titel_x', icon: '🌿', title: 'Corōna cīvica', tier: 1,
            tierName: 'Ehrentitel', unit: 'verliehen', threshold: null, ehrentitel: true }]);
        return [...document.querySelectorAll('.achievement-toast')].pop().textContent;
    });
    await ctx.close();
    if (!/badge_purpur\.png$/.test(r.bild)) throw new Error('Bild: ' + r.bild);
    if (/null/.test(t) || !/Corōna cīvica/.test(t)) throw new Error('Ehrentitel-Text: ' + t);
});

/* ---------- K9/K10 Villa ---------- */
probe('Villa: Adjektivformen stimmen, Nomen ohne Formen fallen raus', async b => {
    const { ctx, page } = await oeffne(b, 'Villa.html');
    const r = await page.evaluate(() => {
        const a = l => globalVocabularyPool.find(v => v.latin === l);
        const f = [];
        const soll = (lemma, gen, k, n, erwartet) => {
            const ist = declineAdjective(a(lemma), gen, k, n);
            if (ist !== erwartet) f.push(lemma + ' ' + gen + k + n + ': ' + ist + ' statt ' + erwartet);
        };
        soll('sacer, sacra, sacrum', 'm.', 0, 0, 'sacer');
        soll('sacer, sacra, sacrum', 'f.', 0, 0, 'sacra');
        soll('sacer, sacra, sacrum', 'n.', 1, 0, 'sacrī');
        soll('āter, ātra, ātrum', 'f.', 3, 0, 'ātram');
        soll('miser, misera, miserum', 'f.', 0, 0, 'misera');
        soll('pulcher, pulchra, pulchrum', 'm.', 3, 1, 'pulchrōs');
        soll('quantus?, -a, -um', 'm.', 0, 0, 'quantus');
        soll('exter(us), -a, -um', 'f.', 0, 0, 'extera');
        soll('multī, -ae, -a', 'm.', 0, 1, 'multī');
        soll('multī, -ae, -a', 'f.', 3, 1, 'multās');
        soll('bonus, -a, -um', 'n.', 0, 1, 'bona');
        // Plural-Adjektive werden nur im Plural gefragt
        maxSelectedLesson = 43;
        nounPool = globalVocabularyPool.filter(v => v.type === 'noun' && nomenVollstaendig(v)).slice(0, 30);
        adjPool = [a('multī, -ae, -a')];
        for (let i = 0; i < 100; i++) {
            const runde = baueRunde();
            if (runde.options.some(o => /multī(us|a$|um$)/.test(o) && !/multī$/.test(o)))
                f.push('Singular von multī: ' + runde.options.join(','));
            if (runde.options.some(o => o == null || /null|undefined/.test(o))) f.push('leer: ' + runde.options);
        }
        for (const l of ['vīs', 'rēs pūblica', 'Circus Maximus'])
            if (nomenVollstaendig(globalVocabularyPool.find(v => v.latin === l))) f.push(l + ' gilt als vollständig');
        return f;
    });
    await ctx.close();
    if (r.length) throw new Error(r.slice(0, 4).join('; '));
});

/* ---------- K11/K12 Arcus ---------- */
probe('Arcus: Partizip-Modus startet mit nur L18 und bucht das echte Verb', async b => {
    const { ctx, page } = await oeffne(b, 'Arcus.html');
    const r = await page.evaluate(() => {
        let gemeldet = null;
        window.alert = t => { gemeldet = t; };
        modus = 'pc';
        LessonFilter.show = (pool, weiter) => weiter(pool.filter(v => v.lesson === 18), [18]);
        promptLessonsAndStart();
        const sichtbar = document.getElementById('game-box').style.display === 'flex';
        const verb = uebungsVerb(currentRound);
        return { gemeldet, sichtbar, verb, satzVerb: currentRound && currentRound.verbLemma,
                 partizip: currentRound && currentRound.tokens.find(t => t.role === 'partizip').lemma };
    });
    await ctx.close();
    if (!r.sichtbar) throw new Error('nicht gestartet: ' + r.gemeldet);
    if (!r.verb || r.verb !== r.partizip) throw new Error('gebucht: ' + r.verb + ', Partizipverb: ' + r.partizip);
});

/* ---------- K13/K14 Pronomina ---------- */
probe('Pronomina: echte Kastenschlüssel, Personalmodus erst ab L3', async b => {
    const { ctx, page } = await oeffne(b, 'Pronomina.html');
    const r = await page.evaluate(() => {
        const f = [];
        const erwartet = { ego: 'ego / mē', 'tū': 'tū / tē', hic: 'hic, haec, hoc', ille: 'ille, illa, illud',
                           is: 'is, ea, id', 'quī': 'quī, quae, quod' };
        for (const k in erwartet) if (kastenSchluessel(k) !== erwartet[k]) f.push(k + ' -> ' + kastenSchluessel(k));
        let gemeldet = null;
        window.alert = t => { gemeldet = t; };
        activePool = globalVocabularyPool.filter(v => v.lesson <= 2);
        maxSelectedLesson = 2;
        currentMode = null;
        startPersonal();
        if (currentMode === 'personal' || !gemeldet) f.push('Personalmodus startet bei L2');
        return f;
    });
    await ctx.close();
    if (r.length) throw new Error(r.join('; '));
});

/* ---------- K15 Pendel ---------- */
probe('Pendel: bei Akkusativ UND Dativ werden beide Objekte gefragt', async b => {
    const { ctx, page } = await oeffne(b, 'Pendel.html');
    const r = await page.evaluate(() => {
        currentRound = { tokens: [{ role: 'sub', text: 'a' }, { role: 'praed', text: 'b' },
                                  { role: 'obj', text: 'c' }, { role: 'dat', text: 'd' }] };
        currentStep = 'obj';
        advanceStep();
        return currentStep;
    });
    await ctx.close();
    if (r !== 'dat') throw new Error('nach dem Akkusativ: ' + r);
});

/* ---------- K16 Scrīnium ---------- */
probe('Scrīnium Paradigma: gelegtes Pergament bleibt beim Drehen und Ablegen im Fach', async b => {
    const { ctx, page } = await oeffne(b, 'Scrinium.html');
    const r = await page.evaluate(() => {
        const aufrufe = [];
        window.setzeInsFach = (el, fach) => aufrufe.push(['fach', fach.id]);
        window.zurueck = () => aufrufe.push(['zurueck']);
        window.legeAufPlatz = () => {};
        window.passeSchriftAn = () => {};
        const el = document.createElement('div');
        const fachA = document.createElement('div'); fachA.id = 'A'; fachA.classList.add('fach');
        const fachB = document.createElement('div'); fachB.id = 'B'; fachB.classList.add('fach', 'sitzt');
        fachA._rolle = el; el._fach = fachA;
        legeInsFach(el, fachB);
        const nachAblegen = aufrufe.slice();
        aufrufe.length = 0;
        plaetze = [{ rolle: el, el: document.createElement('div') }];
        window.dispatchEvent(new Event('resize'));
        return { nachAblegen, nachDrehen: aufrufe.slice(), fach: el._fach && el._fach.id };
    });
    await ctx.close();
    if (JSON.stringify(r.nachAblegen) !== '[["fach","A"]]') throw new Error('Ablegen: ' + JSON.stringify(r.nachAblegen));
    if (JSON.stringify(r.nachDrehen) !== '[["fach","A"]]') throw new Error('Drehen: ' + JSON.stringify(r.nachDrehen));
});

/* ---------- O4/O5/T3 progress.js ---------- */
probe('progress.js: kaputter Speicher wirft nicht, Datum ist örtlich, Zurücksetzen behält den Namen', async b => {
    const { ctx, page } = await oeffne(b, 'index.html', { timezoneId: 'Europe/Berlin' });
    await page.clock.setFixedTime(new Date('2026-12-07T23:30:00Z'));   // 00:30 am 8.12. in Berlin
    const r = await page.evaluate(() => {
        const f = [];
        localStorage.setItem('ludiRomani_progress_v1', '{kaputt');
        try { LudiProgress.recordCount('nachgearbeitet', 1); } catch (e) { f.push('recordCount warf: ' + e.message); }
        localStorage.clear();
        LudiProgress.recordVocabAttempt('amāre', true);
        const tage = JSON.parse(localStorage.getItem('ludiRomani_progress_v1')).achievements.daysPlayed;
        if (tage[0] !== '2026-12-08') f.push('Tag: ' + tage[0]);
        LudiProgress.setName('Cornelia');
        LudiProgress.resetProgress();
        const d = JSON.parse(localStorage.getItem('ludiRomani_progress_v1') || '{}');
        if (!d.profil || d.profil.name !== 'Cornelia') f.push('Name weg');
        if (d.vocab && Object.keys(d.vocab).length) f.push('Vokabeln nicht gelöscht');
        return f;
    });
    await ctx.close();
    if (r.length) throw new Error(r.join('; '));
});

/* ---------- O6 Nacharbeit ---------- */
probe('Nacharbeit: bei mehr als 40 Fragen fallen die ältesten weg', async b => {
    const { ctx, page } = await oeffne(b, 'CircusV.html');
    const r = await page.evaluate(() => {
        const frage = i => ({ aufgabe: 'A', wort: 'w' + i, antworten: ['x', 'y'], richtig: 0 });
        LudiNacharbeit.loeschen();
        LudiNacharbeit.hinterlegen('circus', 'C', Array.from({ length: 40 }, (_, i) => frage(i)));
        LudiNacharbeit.hinterlegen('circus', 'C', [frage('neu')]);
        const d = JSON.parse(localStorage.getItem('ludi_nacharbeit'));
        LudiNacharbeit.loeschen();
        return { n: d.fragen.length, letzte: d.fragen[d.fragen.length - 1].wort, erste: d.fragen[0].wort };
    });
    await ctx.close();
    if (r.n !== 40 || r.letzte !== 'wneu' || r.erste !== 'w1') throw new Error(JSON.stringify(r));
});

/* ---------- O9 Scrīnium Paradigma zählt als gespielt ---------- */
probe('Scrīnium: der Paradigma-Modus zählt für Weitgereist', async b => {
    const { ctx, page } = await oeffne(b, 'Scrinium.html');
    const r = await page.evaluate(() => {
        paradigmaGeschafft();
        return !!LudiProgress.getGameProgress('scrinium');
    });
    await ctx.close();
    if (!r) throw new Error('kein Eintrag unter games.scrinium');
});

/* ---------- O2 Hauptmenü zeigt Issa currits Strecke ---------- */
probe('Hauptmenü: Issa currit zeigt die beste Strecke', async b => {
    const { ctx, page } = await oeffne(b, 'index.html');
    await page.evaluate(() => LudiProgress.recordBest('issacurrit', 'strecke', 321));
    await page.reload();
    await page.waitForTimeout(300);
    const t = await page.evaluate(() =>
        document.querySelector('.game-card[data-game="issacurrit"] .progress-badge').innerText);
    await ctx.close();
    if (!/321 m weit/.test(t)) throw new Error('Band: ' + t);
});

/* ---------- Alle Seiten laden ohne Fehler ---------- */
probe('Alle Seiten laden ohne JavaScript-Fehler', async b => {
    const fs = require('fs');
    const seiten = fs.readdirSync(WURZEL).filter(f => f.endsWith('.html'));
    const kaputt = [];
    for (const s of seiten) {
        const { ctx, fehler } = await oeffne(b, s);
        if (fehler.length) kaputt.push(s + ': ' + fehler[0]);
        await ctx.close();
    }
    if (kaputt.length) throw new Error(kaputt.join('; '));
});

(async () => {
    const browser = await chromium.launch();
    let rot = 0;
    for (const p of proben) {
        try { await p.fn(browser); console.log('  ok    ' + p.name); }
        catch (e) { rot++; console.log('  ROT   ' + p.name + '\n        ' + e.message); }
    }
    await browser.close();
    console.log(rot ? `\n${rot} von ${proben.length} Proben rot.` : `\nAlle ${proben.length} Proben grün.`);
    process.exit(rot ? 1 : 0);
})();
