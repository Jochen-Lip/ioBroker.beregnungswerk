'use strict';

const { expect } = require('chai');
const { tankPegelSoll } = require('./tankPegel');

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
