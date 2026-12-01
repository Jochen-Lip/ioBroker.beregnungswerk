'use strict';

const { expect } = require('chai');
const {
    SYMBOL,
    PUMPE_SYMBOL,
    TANK_SYMBOL,
    BRUNNEN_SYMBOL,
    berechneVentilSymbol,
    berechnePumpeSymbol,
    berechneTankSymbol,
    berechneBrunnenSymbol,
} = require('./ventilSymbol');

describe('berechneVentilSymbol', () => {
    it('zeigt Bereit ohne gesetztes Flag', () => {
        expect(berechneVentilSymbol({})).to.equal(SYMBOL.BEREIT);
    });

    it('zeigt Bewässerung nur wenn das Ventil läuft', () => {
        expect(berechneVentilSymbol({ laeuft: true })).to.equal(SYMBOL.BEWAESSERUNG);
    });

    it('zeigt Pause vor dem Lauf', () => {
        expect(berechneVentilSymbol({ laeuft: true, pause: true })).to.equal(SYMBOL.PAUSE);
    });

    it('zeigt Wartung vor Pause und Lauf', () => {
        expect(berechneVentilSymbol({ laeuft: true, pause: true, wartung: true })).to.equal(SYMBOL.WARTUNG);
    });

    it('zeigt Reparatur vor allen anderen Stufen', () => {
        expect(berechneVentilSymbol({
            laeuft: true,
            pause: true,
            sperre: true,
            wartung: true,
            reparatur: true,
        })).to.equal(SYMBOL.REPARATUR);
    });

    it('zeigt die Schwellen-Sperre vor Lauf und Pause', () => {
        expect(berechneVentilSymbol({ laeuft: true, pause: true, sperre: true })).to.equal(SYMBOL.SPERRE);
    });

    it('zeigt die Schwellen-Sperre auch ohne Lauf', () => {
        expect(berechneVentilSymbol({ sperre: true })).to.equal(SYMBOL.SPERRE);
    });

    it('zeigt Wartung vor der Schwellen-Sperre', () => {
        expect(berechneVentilSymbol({ sperre: true, wartung: true })).to.equal(SYMBOL.WARTUNG);
    });

    it('zeigt die Winterpause vor Reparatur, Wartung und Schwelle', () => {
        expect(berechneVentilSymbol({
            laeuft: true,
            pause: true,
            sperre: true,
            wartung: true,
            reparatur: true,
            zeitraum: true,
        })).to.equal(SYMBOL.ZEITRAUM);
    });
});

describe('berechnePumpeSymbol', () => {
    it('zeigt Aus ohne Lauf und ohne Nachtruhe', () => {
        expect(berechnePumpeSymbol({})).to.equal(PUMPE_SYMBOL.AUS);
    });

    it('zeigt Ein wenn die Pumpe läuft', () => {
        expect(berechnePumpeSymbol({ ein: true })).to.equal(PUMPE_SYMBOL.EIN);
    });

    it('zeigt Nachtruhe vor Ein', () => {
        expect(berechnePumpeSymbol({ ein: true, nachtruhe: true })).to.equal(PUMPE_SYMBOL.NACHTRUHE);
    });

    it('zeigt Wartung vor Nachtruhe und Ein', () => {
        expect(berechnePumpeSymbol({ ein: true, nachtruhe: true, wartung: true })).to.equal(PUMPE_SYMBOL.WARTUNG);
    });

    it('zeigt Reparatur vor Wartung', () => {
        expect(berechnePumpeSymbol({
            ein: true,
            nachtruhe: true,
            wartung: true,
            reparatur: true,
        })).to.equal(PUMPE_SYMBOL.REPARATUR);
    });
});

describe('berechneTankSymbol', () => {
    it('zeigt Leer an oder unter der unteren Grenze', () => {
        expect(berechneTankSymbol(20, 20, 90)).to.equal(TANK_SYMBOL.LEER);
    });

    it('zeigt Halb zwischen den Grenzen', () => {
        expect(berechneTankSymbol(50, 20, 90)).to.equal(TANK_SYMBOL.HALB);
    });

    it('zeigt Voll an oder über der oberen Grenze', () => {
        expect(berechneTankSymbol(90, 20, 90)).to.equal(TANK_SYMBOL.VOLL);
    });
});

describe('berechneBrunnenSymbol', () => {
    it('zeigt Reparatur vor Ein', () => {
        expect(berechneBrunnenSymbol({ ein: true, reparatur: true })).to.equal(BRUNNEN_SYMBOL.REPARATUR);
    });

    it('zeigt Ein und sonst Aus', () => {
        expect(berechneBrunnenSymbol({ ein: true })).to.equal(BRUNNEN_SYMBOL.EIN);
        expect(berechneBrunnenSymbol({})).to.equal(BRUNNEN_SYMBOL.AUS);
    });
});
