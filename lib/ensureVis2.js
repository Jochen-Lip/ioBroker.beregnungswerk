'use strict';

const fs = require('fs');
const path = require('path');

const VIS_INSTANZ = 'vis-2.0';
const PROJEKT = 'beregnungswerk';
const VIS_VERSION = 21;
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
    if (marker && Number(marker.version) >= 999) {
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
    const ansichtVeraltet = ansichtText.indexOf('vis-icontwo') !== -1
        || ansichtText.indexOf('i-vis-universal') !== -1
        || ansichtText.indexOf('sainlogic.0') !== -1
        || ansichtText.indexOf('javascript.0.09-Sonnen') !== -1;
    if (!marker || Number(marker.bilder || 0) !== bilder.gesamt || bilder.kopiert > 0) {
        const bisher = marker || { projekt: PROJEKT, ventile: 4 };
        await dateiSchreiben(
            adapter,
            `${PROJEKT}/vis-meta.json`,
            JSON.stringify(Object.assign({}, bisher, {
                version: Math.max(Number(bisher.version) || 0, VIS_VERSION),
                bilder: bilder.gesamt,
            })),
        );
    }
    if (marker && Number(marker.version) >= VIS_VERSION && !ansichtVeraltet) {
        adapter.log.debug('Vis-2-Ansicht ist bereits angebunden');
        return { geschrieben: false, grund: 'aktuell' };
    }

    if (!marker) {
        try {
            const vorhanden = await dateiLesen(adapter, `${PROJEKT}/vis-views.json`);
            const text = Buffer.isBuffer(vorhanden) ? vorhanden.toString('utf8') : String(vorhanden || '');
            if (text && text.indexOf('beregnungswerkVis') === -1) {
                adapter.log.warn(
                    `Vis-2-Projekt „${PROJEKT}“ existiert bereits und wird nicht überschrieben`,
                );
                return { geschrieben: false, grund: 'fremd' };
            }
        } catch (e) {
            // Projekt fehlt noch
        }
    }

    const ansicht = fs.readFileSync(path.join(ADMIN, 'vis-ansicht.html'));
    await dateiSchreiben(adapter, `${PROJEKT}/ansicht.html`, ansicht);
    await dateiSchreiben(
        adapter,
        `${PROJEKT}/vis-views.json`,
        JSON.stringify(visProjekt()),
    );
    await dateiSchreiben(
        adapter,
        `${PROJEKT}/vis-user.css`,
        '',
    );
    await dateiSchreiben(
        adapter,
        `${PROJEKT}/vis-meta.json`,
        JSON.stringify({ version: VIS_VERSION, projekt: PROJEKT, ventile: 4, bilder: bilderImPaket().length }),
    );
    adapter.log.info(
        'Vis-2-Muster angelegt: Projekt beregnungswerk, Seite Bewässerung, Betrieb, Ventile, Zeiten, Schwellen, Wetter und Tank',
    );
    return { geschrieben: true, grund: 'neu' };
}

module.exports = {
    ensureVis2Project,
    visProjekt,
    VIS_VERSION,
    PROJEKT,
};
