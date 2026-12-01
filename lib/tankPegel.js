'use strict';

function tankZahl(val, ersatz) {
    if (val == null || val === '') return ersatz;
    const n = Number(String(val).trim().replace(',', '.'));
    return Number.isFinite(n) ? n : ersatz;
}

/**
 * Unterer Wert einschalten, oberer Wert ausschalten, dazwischen den Zustand halten.
 * @param {number|string|null} fuellstand
 * @param {number|string|null} unten
 * @param {number|string|null} oben
 * @param {boolean|null|undefined} bisher
 * @returns {boolean|null}
 */
function tankPegelSoll(fuellstand, unten, oben, bisher) {
    const zahl = tankZahl(fuellstand, NaN);
    const u = tankZahl(unten, NaN);
    const o = tankZahl(oben, NaN);
    const gehalten = bisher == null ? null : !!bisher;
    if (!Number.isFinite(zahl) || !Number.isFinite(u) || !Number.isFinite(o)) return gehalten;
    if (zahl <= u) return true;
    if (zahl >= o) return false;
    return gehalten;
}

function schalterAn(val) {
    if (val === true || val === 1 || val === '1' || val === 'true' || val === 'TRUE' || val === 'on' || val === 'ON' || val === 'Ein' || val === 'Ja') {
        return true;
    }
    if (val === false || val === 0 || val === '0' || val === 'false' || val === 'FALSE' || val === 'off' || val === 'OFF' || val === 'Aus' || val === 'Nein') {
        return false;
    }
    return null;
}

/**
 * Logik der Tankpumpe. an = Pumpe soll laufen. hardware = Pegel am Ausgang.
 * Ein/Aus invertieren dreht nur hardware. Ohne gültigen Messwert kein Schaltbefehl.
 * @returns {{an: boolean|null, hardware: boolean|null}}
 */
function tankPumpeBefehl(opts) {
    const o = opts || {};
    let an;
    if (o.art === 'analog') {
        an = schalterAn(o.schalter);
        if (an == null) return { an: null, hardware: null };
    } else {
        an = tankPegelSoll(o.fuellstand, o.unten, o.oben, o.bisher);
        if (an == null) return { an: null, hardware: null };
    }
    an = !!an;
    return { an, hardware: o.invertieren ? !an : an };
}

/**
 * Mehrere Tanks an einem Ausgang: Befüllen gewinnt.
 * Unterschiedliches Ein/Aus-Invertieren wird nicht angewendet, der Ausgang geht auf Ein.
 * @param {Array<{an: boolean|null, invertieren?: boolean}>} stimmen
 * @returns {{an: boolean|null, hardware: boolean|null, invertKonflikt: boolean}}
 */
function tankAusgangSoll(stimmen) {
    const gueltig = (stimmen || []).filter((s) => s && (s.an === true || s.an === false));
    if (!gueltig.length) return { an: null, hardware: null, invertKonflikt: false };
    const an = gueltig.some((s) => s.an === true);
    const inverts = gueltig.map((s) => !!s.invertieren);
    const invertKonflikt = inverts.some((v) => v !== inverts[0]);
    const invert = invertKonflikt ? false : inverts[0];
    return { an, hardware: invert ? !an : an, invertKonflikt };
}

module.exports = {
    tankZahl,
    tankPegelSoll,
    tankPumpeBefehl,
    tankAusgangSoll,
};
