'use strict';

const fs = require('fs');
const path = require('path');

const VIS_INSTANZ = 'vis-2.0';
const PROJEKT = 'beregnungswerk';
const VIS_VERSION = 10;
/** Editor dieser Installation: Web-Adapter der gleichen ioBroker-Instanz, Projekt und Seite der Ansicht. */
const EDITOR_LINK = '%web_protocol%://%ip%:%web_port%/vis-2/edit.html?beregnungswerk#Bewässerung_fertig';
const ADMIN = path.join(__dirname, '..', 'admin');

const BILDER = [
    'regner.png',
    'regner.gif',
    'regner1.gif',
    'regner-koerper-gelb.png',
    'regner-kopf-rot.png',
    'tank-leer.png',
    'tank-halb.png',
    'tank-voll.png',
    'tank-3d-000.png',
    'tank-3d-010.png',
    'tank-3d-020.png',
    'tank-3d-030.png',
    'tank-3d-040.png',
    'tank-3d-055.png',
    'tank-3d-065.png',
    'tank-3d-075.png',
    'tank-3d-085.png',
    'tank-3d-095.png',
    'tank-3d-100.png',
    'pumpe-rot.png',
    'pumpe-gruen.png',
    'pumpe-grau.png',
    'brunnenpumpe-rot.png',
    'brunnenpumpe-gruen.png',
    'brunnenpumpe-grau.png',
    'rohr-kreuzstueck.png',
    'rohr-gerade-senkrecht.png',
    'rohr-t-stueck.png',
    'rohr-bogen-90.png',
    'rohr-gerade-waagerecht.png',
    'rohr-kreuzstueck-blau.png',
    'rohr-gerade-senkrecht-blau.png',
    'rohr-t-stueck-blau.png',
    'rohr-bogen-90-blau.png',
    'rohr-gerade-waagerecht-blau.png',
    'rohr-bogen-90-unten-links.png',
    'rohr-bogen-90-oben-rechts.png',
    'rohr-bogen-90-oben-links.png',
    'rohr-t-stueck-oben.png',
    'rohr-t-stueck-rechts.png',
    'rohr-t-stueck-links.png',
    'rohr-gerade-senkrecht-bund-unten.png',
    'rohr-gerade-waagerecht-bund-rechts.png',
    'rohr-bogen-90-unten-links-blau.png',
    'rohr-bogen-90-oben-rechts-blau.png',
    'rohr-bogen-90-oben-links-blau.png',
    'rohr-t-stueck-oben-blau.png',
    'rohr-t-stueck-rechts-blau.png',
    'rohr-t-stueck-links-blau.png',
    'rohr-gerade-senkrecht-bund-unten-blau.png',
    'rohr-gerade-waagerecht-bund-rechts-blau.png',
    'sprinkler-weiss.gif',
    'sprinkler-still.png',
    'sprinkler-aus.png',
    'kreuz.png',
    'pause-orange.png',
    'schalter-ein.png',
    'schalter-aus.png',
    'regen.png',
    'sonnenaufgang.png',
    'sonnenuntergang.png',
    'temperatur.png',
    'feuchtigkeit.png',
    'brunnenpumpe.png',
    'kies.png',
    'pumpe.png',
    'pumpe-hell.png',
    'pumpe-an.png',
    'temperatur-hell.png',
    'regen-hell.png',
    'feuchtigkeit-hell.png',
    'sonnenaufgang-hell.png',
    'sonnenuntergang-hell.png',
    'tank.png',
    'OFF2.png',
    'ON2.png',
    'SP_w.gif',
    'SP_w_orange.gif',
    'kreuz-rot.png',
    'lowbattery.png',
    'off4-4.png',
    'rechts.png',
    'Gruen-Rot.png',
    'SP_Grau-gruen.png',
    'button-off-blau.png',
    'button-off-rot.png',
    'button-on-gelb.png',
    'button-on-gruen.png',
    'pumpe-grau1.png',
    'pumpe-grau2.png',
    'pumpe-gruen1.png',
    'pumpe-gruen2.png',
    'pumpe-rot2.png',
];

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
    if (marker && Number(marker.version) >= VIS_VERSION) {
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
    for (let i = 0; i < BILDER.length; i += 1) {
        const name = BILDER[i];
        const inhalt = fs.readFileSync(path.join(ADMIN, 'vis-bilder', name));
        await dateiSchreiben(adapter, `${PROJEKT}/vis-bilder/${name}`, inhalt);
    }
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
        JSON.stringify({ version: VIS_VERSION, projekt: PROJEKT, ventile: 4 }),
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
