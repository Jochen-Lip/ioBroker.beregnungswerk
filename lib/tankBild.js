'use strict';

/** Bildordner der Vis. Gleiche Kammer wie im bisherigen Tank-Widget, 440×620. */
const BILD_BASIS = '/vis-2.0/beregnungswerk/vis-bilder/';
const KAMMER_OBEN = 0.1371;
const KAMMER_UNTEN = 0.8968;
const STANDARD_LEER = 'tank-leer.png';
const STANDARD_VOLL = 'tank-voll.png';
const STUFEN = [0, 10, 20, 30, 40, 55, 65, 75, 85, 95, 100];

function dateiname(roh) {
    let name = String(roh || '').trim();
    if (!name) return '';
    name = name.split(/[?#]/)[0];
    name = name.split(/[/\\]/).pop();
    if (!name || name === '.' || name === '..' || name.indexOf('..') >= 0) return '';
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(name)) return '';
    return name;
}

function pfad(name) {
    return BILD_BASIS + name;
}

function anteilAusFuellstand(ist) {
    const n = Number(String(ist == null ? '' : ist).replace(',', '.'));
    const wert = Number.isFinite(n) ? n : 0;
    if (wert <= 0) return 0;
    if (wert >= 100) return 1;
    return wert / 100;
}

function schnittAusAnteil(anteil) {
    const a = anteil < 0 ? 0 : (anteil > 1 ? 1 : anteil);
    const schnitt = (KAMMER_UNTEN - a * (KAMMER_UNTEN - KAMMER_OBEN)) * 100;
    return Math.round(schnitt * 100) / 100;
}

function stufenDatei(anteil) {
    const prozent = anteil * 100;
    let gewaehlt = STUFEN[0];
    for (let i = 0; i < STUFEN.length; i += 1) {
        const stufe = STUFEN[i];
        if (Math.abs(stufe - prozent) < Math.abs(gewaehlt - prozent)) gewaehlt = stufe;
    }
    return `tank-3d-${String(gewaehlt).padStart(3, '0')}.png`;
}

/**
 * Löst den Bildnamen eines Tanks in die beiden Vis-Ebenen auf.
 * Leer oder tank-leer.png: das feste Paar. Name mit -leer: passende -voll-Datei.
 * tank-3d: eine Stufe nach dem Füllstand. Jede andere Datei, auch gif, bleibt ein ganzes Bild.
 * @param {string} roh
 * @param {number|string|null} fuellstand
 */
function loeseTankBild(roh, fuellstand) {
    const name = dateiname(roh);
    const anteil = anteilAusFuellstand(fuellstand);
    const schnitt = schnittAusAnteil(anteil);
    if (!name || name === STANDARD_LEER || name === 'tank' || name === 'tank-leer') {
        return { art: 'paar', leer: pfad(STANDARD_LEER), voll: pfad(STANDARD_VOLL), schnitt };
    }
    if (name === 'tank-3d' || name === 'tank-3d.png') {
        const url = pfad(stufenDatei(anteil));
        return { art: 'stufen', leer: url, voll: url, schnitt: 100 };
    }
    const paar = name.match(/^(.*)-leer(\.(?:png|gif|jpe?g|webp|svg))$/i);
    if (paar) {
        return { art: 'paar', leer: pfad(name), voll: pfad(`${paar[1]}-voll${paar[2]}`), schnitt };
    }
    const url = pfad(name);
    return { art: 'einzeln', leer: url, voll: url, schnitt: 100 };
}

module.exports = {
    BILD_BASIS,
    KAMMER_OBEN,
    KAMMER_UNTEN,
    loeseTankBild,
};
