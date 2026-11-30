'use strict';

const { expect } = require('chai');
const { loeseTankBild } = require('./tankBild');

const BASIS = '/vis-2.0/beregnungswerk/vis-bilder/';

describe('loeseTankBild', () => {
    it('nutzt ohne Angabe das feste Paar und schneidet nach dem Füllstand', () => {
        const bild = loeseTankBild('', 0);
        expect(bild.art).to.equal('paar');
        expect(bild.leer).to.equal(`${BASIS}tank-leer.png`);
        expect(bild.voll).to.equal(`${BASIS}tank-voll.png`);
        expect(bild.schnitt).to.equal(89.68);
    });

    it('schneidet bei 20 wie die bisherige Vis-Formel', () => {
        const bild = loeseTankBild('tank-leer.png', 20);
        const erwartet = Number(((0.8968 - Math.max(0, Math.min(1, 20 / 100)) * (0.8968 - 0.1371)) * 100).toFixed(2));
        expect(bild.schnitt).to.equal(erwartet);
    });

    it('sucht zu einem eigenen Leerbild die Volldatei', () => {
        const bild = loeseTankBild('brunnen-leer.png', 100);
        expect(bild.art).to.equal('paar');
        expect(bild.leer).to.equal(`${BASIS}brunnen-leer.png`);
        expect(bild.voll).to.equal(`${BASIS}brunnen-voll.png`);
        expect(bild.schnitt).to.equal(13.71);
    });

    it('wählt bei tank-3d die nächste Stufe und blendet die zweite Ebene aus', () => {
        const bild = loeseTankBild('tank-3d', 22);
        expect(bild.art).to.equal('stufen');
        expect(bild.leer).to.equal(`${BASIS}tank-3d-020.png`);
        expect(bild.voll).to.equal(bild.leer);
        expect(bild.schnitt).to.equal(100);
    });

    it('zeigt eine einzelne gif-Datei ganz', () => {
        const bild = loeseTankBild('/vis-2.0/beregnungswerk/vis-bilder/regen.gif', 40);
        expect(bild.art).to.equal('einzeln');
        expect(bild.leer).to.equal(`${BASIS}regen.gif`);
        expect(bild.schnitt).to.equal(100);
    });

    it('nimmt nur den Dateinamen und bleibt im Bildordner', () => {
        const bild = loeseTankBild('../geheim.png', 10);
        expect(bild.leer).to.equal(`${BASIS}geheim.png`);
        expect(loeseTankBild('..', 10).leer).to.equal(`${BASIS}tank-leer.png`);
        expect(loeseTankBild('ordner/../..', 10).leer).to.equal(`${BASIS}tank-leer.png`);
    });
});
