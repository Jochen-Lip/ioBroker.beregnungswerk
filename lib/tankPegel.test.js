'use strict';

const { expect } = require('chai');
const { tankPegelSoll, tankPumpeBefehl, tankAusgangSoll } = require('./tankPegel');

describe('tankPegelSoll', () => {
    it('schaltet ein, wenn der Füllstand den unteren Wert erreicht oder darunter liegt', () => {
        expect(tankPegelSoll(0, 20.7, 90, false)).to.equal(true);
        expect(tankPegelSoll(20, 20.7, 90, false)).to.equal(true);
        expect(tankPegelSoll(20.7, '20,7', 90, false)).to.equal(true);
    });

    it('schaltet aus, wenn der Füllstand über dem oberen Wert liegt', () => {
        expect(tankPegelSoll(99, 20.7, 90, true)).to.equal(false);
    });

    it('lässt den Zustand zwischen den Werten unverändert', () => {
        expect(tankPegelSoll(50, 20.7, 90, true)).to.equal(true);
        expect(tankPegelSoll(50, 20.7, 90, false)).to.equal(false);
        expect(tankPegelSoll(21, 20.7, 90, false)).to.equal(false);
    });

    it('schaltet aus, sobald der obere Wert erreicht ist', () => {
        expect(tankPegelSoll(90, 20.7, 90, true)).to.equal(false);
        expect(tankPegelSoll(120, 20.7, 90, true)).to.equal(false);
    });

    it('fasst einen leeren Messwert nicht als Schaltbefehl auf', () => {
        expect(tankPegelSoll(null, 20.7, 90, true)).to.equal(true);
        expect(tankPegelSoll('', 20.7, 90, false)).to.equal(false);
    });
});

describe('tankPumpeBefehl', () => {
    it('schaltet die Pumpe ein, wenn der Füllstand den unteren Wert unterschreitet', () => {
        const befehl = tankPumpeBefehl({ fuellstand: 15, unten: 40, oben: 90, bisher: false });
        expect(befehl.an).to.equal(true);
        expect(befehl.hardware).to.equal(true);
    });

    it('dreht bei Ein/Aus invertieren nur den Ausgang, die Pumpe bleibt ein', () => {
        const befehl = tankPumpeBefehl({
            fuellstand: 15, unten: 40, oben: 90, bisher: false, invertieren: true,
        });
        expect(befehl.an).to.equal(true);
        expect(befehl.hardware).to.equal(false);
    });

    it('schaltet aus, sobald der obere Wert erreicht ist', () => {
        const befehl = tankPumpeBefehl({ fuellstand: 90, unten: 40, oben: 90, bisher: true });
        expect(befehl.an).to.equal(false);
        expect(befehl.hardware).to.equal(false);
    });

    it('gibt ohne Messwert und ohne bisherigen Zustand keinen Schaltbefehl', () => {
        const befehl = tankPumpeBefehl({ fuellstand: null, unten: 40, oben: 90, bisher: null });
        expect(befehl.an).to.equal(null);
        expect(befehl.hardware).to.equal(null);
    });

    it('hält im Band den letzten Zustand', () => {
        const an = tankPumpeBefehl({ fuellstand: 50, unten: 40, oben: 90, bisher: true });
        const aus = tankPumpeBefehl({ fuellstand: 50, unten: 40, oben: 90, bisher: null });
        expect(an.an).to.equal(true);
        expect(aus.an).to.equal(null);
    });
});

describe('tankAusgangSoll', () => {
    it('lässt die Befüllung gewinnen, wenn ein zweiter Tank denselben Ausgang aus schalten will', () => {
        const soll = tankAusgangSoll([
            { an: true, invertieren: false },
            { an: false, invertieren: false },
        ]);
        expect(soll.an).to.equal(true);
        expect(soll.hardware).to.equal(true);
        expect(soll.invertKonflikt).to.equal(false);
    });

    it('schaltet bei uneinigem Invertieren auf Ein, damit die Pumpe läuft', () => {
        const soll = tankAusgangSoll([
            { an: true, invertieren: true },
            { an: false, invertieren: false },
        ]);
        expect(soll.an).to.equal(true);
        expect(soll.hardware).to.equal(true);
        expect(soll.invertKonflikt).to.equal(true);
    });

    it('invertiert den gemeinsamen Ausgang nur, wenn alle Tanks gleich invertieren', () => {
        const soll = tankAusgangSoll([
            { an: true, invertieren: true },
        ]);
        expect(soll.an).to.equal(true);
        expect(soll.hardware).to.equal(false);
        expect(soll.invertKonflikt).to.equal(false);
    });
});
