'use strict';

/** Einstellungen je Tank (Tab Wassertank). */
const FELDER = [
    { key: 'Aktiv', type: 'boolean', def: false, name: 'Tank aktiv' },
    { key: 'Name', type: 'string', def: '', name: 'Name' },
    { key: 'AnzeigeOid', type: 'string', def: '', name: 'Objekt-ID des Füllstands' },
    { key: 'Bild', type: 'string', def: '', name: 'Bild in der Vis' },
    { key: 'BildMitPegel', type: 'boolean', def: true, name: 'Wasserpegel über dem Bild' },
    { key: 'DarstellungAktiv', type: 'boolean', def: false, name: 'Darstellung aktiv' },
    { key: 'WasserAktiv', type: 'boolean', def: false, name: 'Schwellen nutzen' },
    { key: 'WasserArt', type: 'string', def: 'tank', name: 'Quelle' },
    { key: 'WasserUnten', type: 'number', def: 20, name: 'Unterer Wert' },
    { key: 'WasserOben', type: 'number', def: 90, name: 'Oberer Wert' },
    { key: 'WasserVergleich', type: 'boolean', def: false, name: 'Schwelle invertieren' },
    { key: 'WasserVerzoegerung', type: 'number', def: 0, name: 'Verzögerung Ein' },
    { key: 'WasserVerzoegerungAus', type: 'number', def: 0, name: 'Verzögerung Aus' },
    { key: 'PumpeSteuern', type: 'boolean', def: false, name: 'Pumpe steuern' },
    { key: 'Pumpen', type: 'string', def: '', name: 'Gebundene Pumpen' },
    { key: 'PumpeAusgang', type: 'string', def: '', name: 'Pumpenausgang' },
    { key: 'Invertieren', type: 'boolean', def: false, name: 'Ein/Aus invertieren' },
    { key: 'PauseSchleife', type: 'boolean', def: true, name: 'Schleife pausieren, bis die Befüllung stoppt' },
];

function konfigRel(nr, key) {
    return `WassertankSteuerung.Tank${nr}.Konfig.${key}`;
}

function anzeigeRel(nr, key) {
    return `WassertankSteuerung.Tank${nr}.Anzeigen.${key || 'Fuellstand'}`;
}

function fullId(ns, nr, key) {
    return `${ns}.${konfigRel(nr, key)}`;
}

function anzeigeFull(ns, nr, key) {
    return `${ns}.${anzeigeRel(nr, key)}`;
}

module.exports = {
    FELDER,
    konfigRel,
    anzeigeRel,
    fullId,
    anzeigeFull,
};
