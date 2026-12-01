'use strict';

const fs = require('node:fs');
const path = require('node:path');

const VIS_INSTANZ = 'vis-2.0';
const PROJEKT = 'beregnungswerk';
const VIS_VERSION = 27;
/** Editor dieser Installation: Web-Adapter der gleichen ioBroker-Instanz, Projekt und Seite der Ansicht. */
const EDITOR_LINK = '%web_protocol%://%ip%:%web_port%/vis-2/edit.html?beregnungswerk#Bewässerung_fertig';
const ADMIN = path.join(__dirname, '..', 'admin');

const BILD_ENDUNGEN = ['.png', '.gif', '.jpg', '.jpeg', '.svg', '.webp'];

function bilderImPaket() {
    return fs.readdirSync(path.join(ADMIN, 'vis-bilder')).filter((name) => {
        const klein = name.toLowerCase();
        return BILD_ENDUNGEN.some((endung) => klein.endsWith(endung));
    });
}

function dateiLesen(adapter, rel) {
    return new Promise((resolve, reject) => {
        adapter.readFile(VIS_INSTANZ, rel, (err, data) => {
            if (err) reject(err);
            else resolve(data);
        });
    });
}

function dateiSchreiben(adapter, rel, inhalt) {
    return new Promise((resolve, reject) => {
        adapter.writeFile(VIS_INSTANZ, rel, inhalt, (err) => {
            if (err) reject(err);
            else resolve();
        });
    });
}

function visProjekt() {
    const roh = fs.readFileSync(path.join(ADMIN, 'vis-vorlage.json'), 'utf8');
    const projekt = JSON.parse(roh);
    const seite = 'Bewässerung_fertig';
    projekt.___settings = Object.assign({}, projekt.___settings, {
        scripts: '',
        folders: [],
        openedViews: [seite],
        beregnungswerkVis: String(VIS_VERSION),
    });
    const ansicht = projekt[seite];
    if (ansicht && ansicht.widgets) {
        Object.keys(ansicht.widgets).forEach((id) => {
            const widget = ansicht.widgets[id];
            widget.data = widget.data || {};
            widget.data.locked = false;
            widget.data.g_fixed = false;
        });
        ansicht.settings = ansicht.settings || {};
        ansicht.settings.useAsDefault = true;
    }
    return projekt;
}

function ordnerLesen(adapter, rel) {
    return new Promise((resolve) => {
        adapter.readDir(VIS_INSTANZ, rel, (err, dateien) => {
            if (err || !dateien) resolve([]);
            else resolve(dateien);
        });
    });
}

/** Kopiert jede Bilddatei aus dem Paket nach vis-2.0/beregnungswerk/vis-bilder. Fehlende oder abweichende Dateien werden auch nachgezogen, wenn der Zähler schon „vollständig“ sagt. */
async function bilderSicherstellen(adapter) {
    const bilder = bilderImPaket();
    const vorhanden = await ordnerLesen(adapter, `${PROJEKT}/vis-bilder`);
    const groesse = new Map();
    vorhanden.forEach((eintrag) => {
        const istOrdner = typeof eintrag.isDir === 'function' ? eintrag.isDir() : !!eintrag.isDir;
        if (!eintrag || !eintrag.file || istOrdner) return;
        const size = eintrag.stats && eintrag.stats.size;
        groesse.set(eintrag.file, Number(size));
    });
    let kopiert = 0;
    for (let i = 0; i < bilder.length; i += 1) {
        const name = bilder[i];
        const inhalt = fs.readFileSync(path.join(ADMIN, 'vis-bilder', name));
        if (groesse.get(name) === inhalt.length) continue;
        await dateiSchreiben(adapter, `${PROJEKT}/vis-bilder/${name}`, inhalt);
        kopiert += 1;
    }
    if (kopiert > 0) {
        adapter.log.info(`Vis-Bilder kopiert: ${kopiert} von ${bilder.length} nach ${PROJEKT}/vis-bilder`);
    }
    return { gesamt: bilder.length, kopiert };
}

async function markerLesen(adapter) {
    try {
        const roh = await dateiLesen(adapter, `${PROJEKT}/vis-meta.json`);
        const text = Buffer.isBuffer(roh) ? roh.toString('utf8') : String(roh || '');
        return JSON.parse(text);
    } catch (e) {
        return null;
    }
}

/** Die lokale Testansicht bleibt. Eine frühere Sperre „fremde Ansicht“ gilt nicht. */
function ansichtIstFest(marker) {
    if (!marker) return false;
    if (marker.fest === true) return true;
    return String(marker.hinweis || '').indexOf('Testansicht ist fest') !== -1;
}

function istEigenesMuster(text) {
    return text.indexOf('beregnungswerk.0') !== -1 && text.indexOf('Bewässerung_fertig') !== -1;
}

/**
 * Legt die Vis-2-Ansicht mit vier Ventilen an und bindet sie an beregnungswerk.0.
 * Eine schon vorhandene fremde Ansicht gleichen Namens bleibt unangetastet.
 * @param {import('@iobroker/adapter-core').Adapter} adapter
 */
async function ensureEditorLink(adapter) {
    const id = `system.adapter.${adapter.namespace}`;
    const obj = await adapter.getForeignObjectAsync(id).catch(() => null);
    const aktuell = obj && obj.common && obj.common.localLinks && obj.common.localLinks._default;
    if (aktuell && aktuell.link === EDITOR_LINK) return;
    await adapter.extendForeignObjectAsync(id, {
        common: {
            localLinks: {
                _default: {
                    link: EDITOR_LINK,
                    name: {
                        en: 'VIS-2 editor',
                        de: 'Vis-2 Editor',
                    },
                },
            },
        },
    });
    adapter.log.info('Instanz-Button öffnet den Vis-2-Editor dieser Installation');
}

async function ensureVis2Project(adapter) {
    await ensureEditorLink(adapter).catch((e) =>
        adapter.log.warn(`Vis-2-Editor-Link: ${e.message || e}`),
    );

    const vis = await adapter.getForeignObjectAsync(`system.adapter.${VIS_INSTANZ}`).catch(() => null);
    if (!vis) {
        adapter.log.info('Vis-2 ist nicht installiert – die Ansicht bleibt im Reiter Visualisierung');
        return { geschrieben: false, grund: 'kein-vis-2' };
    }

    const marker = await markerLesen(adapter);
    if (ansichtIstFest(marker)) {
        return { geschrieben: false, grund: 'fest' };
    }
    const bilder = await bilderSicherstellen(adapter);
    let ansichtText = '';
    try {
        const vorhanden = await dateiLesen(adapter, `${PROJEKT}/vis-views.json`);
        ansichtText = Buffer.isBuffer(vorhanden) ? vorhanden.toString('utf8') : String(vorhanden || '');
    } catch (e) {
        ansichtText = '';
    }
    const projektDa = ansichtText.indexOf('"widgets"') !== -1;
    if (projektDa && !istEigenesMuster(ansichtText)) {
        adapter.log.info('Vis-2-Ansicht ist vorhanden und wird nicht ersetzt');
        return { geschrieben: false, grund: 'fremd' };
    }
    const altVersion = marker ? Number(marker.version) || 0 : 0;
    const textAlt = ansichtText.indexOf('Keine Winterpause') === -1 || ansichtText.indexOf('Bewässerung stoppen') === -1;
    const musterAktualisieren = projektDa && (altVersion !== VIS_VERSION || textAlt);
    if (projektDa && !musterAktualisieren) {
        if (!marker || Number(marker.bilder || 0) !== bilder.gesamt || bilder.kopiert > 0) {
            const bisher = marker || { projekt: PROJEKT, ventile: 4 };
            await dateiSchreiben(
                adapter,
                `${PROJEKT}/vis-meta.json`,
                JSON.stringify(Object.assign({}, bisher, {
                    version: VIS_VERSION,
                    bilder: bilder.gesamt,
                })),
            );
        }
        adapter.log.info('Vis-2-Ansicht ist vorhanden und wird nicht ersetzt');
        return { geschrieben: false, grund: 'vorhanden' };
    }

    const ansicht = fs.readFileSync(path.join(ADMIN, 'vis-ansicht.html'));
    await dateiSchreiben(adapter, `${PROJEKT}/ansicht.html`, ansicht);
    await dateiSchreiben(
        adapter,
        `${PROJEKT}/vis-views.json`,
        JSON.stringify(visProjekt()),
    );
    if (!projektDa) {
        await dateiSchreiben(
            adapter,
            `${PROJEKT}/vis-user.css`,
            '',
        );
    }
    await dateiSchreiben(
        adapter,
        `${PROJEKT}/vis-meta.json`,
        JSON.stringify({ version: VIS_VERSION, projekt: PROJEKT, ventile: 4, bilder: bilderImPaket().length }),
    );
    adapter.log.info(
        musterAktualisieren
            ? 'Vis-2-Muster aktualisiert: Ein/Aus, Winterpause, Leitung, Ventile, Zeiten, Schwellen und Tank'
            : 'Vis-2-Muster angelegt: Projekt beregnungswerk, Seite Bewässerung, Betrieb, Ventile, Zeiten, Schwellen, Wetter und Tank',
    );
    return { geschrieben: true, grund: musterAktualisieren ? 'aktualisiert' : 'neu' };
}

/**
 * Nimmt Widgets aus der Vis, die noch auf eine gelöschte Pumpe zeigen.
 * @param {import('@iobroker/adapter-core').Adapter} adapter
 * @param {number|string} nr
 */
async function entfernePumpeAusVis(adapter, nr) {
    const n = parseInt(nr, 10);
    if (!Number.isFinite(n) || n < 1) return { entfernt: 0 };
    const muster = new RegExp(`Pumpen\\.Pumpe${n}(?!\\d)`);
    let text = '';
    try {
        const vorhanden = await dateiLesen(adapter, `${PROJEKT}/vis-views.json`);
        text = Buffer.isBuffer(vorhanden) ? vorhanden.toString('utf8') : String(vorhanden || '');
    } catch (e) {
        return { entfernt: 0 };
    }
    let projekt;
    try {
        projekt = JSON.parse(text);
    } catch (e) {
        return { entfernt: 0 };
    }
    let entfernt = 0;
    Object.keys(projekt).forEach((name) => {
        const ansicht = projekt[name];
        if (!ansicht || !ansicht.widgets) return;
        Object.keys(ansicht.widgets).forEach((id) => {
            if (!muster.test(JSON.stringify(ansicht.widgets[id]))) return;
            delete ansicht.widgets[id];
            entfernt += 1;
        });
    });
    if (entfernt > 0) {
        await dateiSchreiben(adapter, `${PROJEKT}/vis-views.json`, JSON.stringify(projekt));
        adapter.log.info(`Vis: ${entfernt} Widget(s) von Pumpe ${n} entfernt`);
    }
    return { entfernt };
}

/**
 * Kleine Beschriftung zwischen den beiden weißen Punkten einer Karte.
 * @param {string} schluessel
 * @param {string} name
 */
function kartenNameHtml(schluessel, name) {
    const sicher = String(name || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    return `<div data-bw-name="${schluessel}" style="box-sizing:border-box;width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#ffffff;font-size:11px;line-height:1;font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;pointer-events:none;">${sicher}</div>`;
}

/**
 * Schreibt die Tab-Namen in die Vis-Karten, die data-bw-name tragen.
 * @param {import('@iobroker/adapter-core').Adapter} adapter
 * @param {Record<string, string>} namen
 */
async function schreibeVisKartennamen(adapter, namen) {
    if (!adapter || typeof adapter.readFile !== 'function' || !namen) return { geaendert: 0 };
    let text = '';
    try {
        const roh = await dateiLesen(adapter, `${PROJEKT}/vis-views.json`);
        text = Buffer.isBuffer(roh) ? roh.toString('utf8') : String(roh || '');
    } catch (e) {
        return { geaendert: 0 };
    }
    let projekt;
    try {
        projekt = JSON.parse(text);
    } catch (e) {
        return { geaendert: 0 };
    }
    let geaendert = 0;
    Object.keys(projekt).forEach((seite) => {
        const widgets = projekt[seite] && projekt[seite].widgets;
        if (!widgets) return;
        Object.keys(widgets).forEach((id) => {
            const data = widgets[id] && widgets[id].data;
            if (!data || typeof data.html !== 'string') return;
            const treffer = data.html.match(/data-bw-name="([^"]+)"/);
            if (!treffer || !Object.prototype.hasOwnProperty.call(namen, treffer[1])) return;
            const neu = kartenNameHtml(treffer[1], namen[treffer[1]]);
            if (data.html === neu) return;
            data.html = neu;
            widgets[id].tpl = 'tplHtml';
            geaendert += 1;
        });
    });
    if (geaendert > 0) {
        await dateiSchreiben(adapter, `${PROJEKT}/vis-views.json`, JSON.stringify(projekt));
        adapter.log.info(`Vis-Namen zwischen den Punkten: ${geaendert}`);
    }
    return { geaendert };
}

module.exports = {
    ensureVis2Project,
    entfernePumpeAusVis,
    schreibeVisKartennamen,
    kartenNameHtml,
    visProjekt,
    VIS_VERSION,
    PROJEKT,
};
