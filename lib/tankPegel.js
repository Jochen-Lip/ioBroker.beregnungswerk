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

module.exports = {
    tankZahl,
    tankPegelSoll,
};
