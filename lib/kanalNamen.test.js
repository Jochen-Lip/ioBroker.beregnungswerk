'use strict';

const { expect } = require('chai');
const { syncKanalAnzeigenamen, zeilenAnzeigeName } = require('./ensureAdapterStates');

describe('Objektnamen aus Tab 1 und Tab 3', () => {
    it('leerer Name fällt auf den Kanal-Standard zurück', () => {
        expect(zeilenAnzeigeName({ sprinkleName: '  Test1  ' }, 'Ventil 1')).to.equal('Test1');
        expect(zeilenAnzeigeName({ sprinkleName: '   ' }, 'Ventil 1')).to.equal('Ventil 1');
        expect(zeilenAnzeigeName(null, 'Pumpe1')).to.equal('Pumpe1');
    });

    it('setzt den Kanalnamen aus Ventilauswahl und Pumpensteuerung', async () => {
        const objects = {
            Ventil1: { type: 'channel', common: { name: 'Ventil 1' }, native: {} },
            'Ventil1.Konfig.Bewaesserungsdauer': { type: 'state', common: { name: 'Ventil 1 Dauer' }, native: {} },
            'SchleifenSteuerung.Ventil1': { type: 'state', common: { name: 'Ventil1 in Schleife' }, native: {} },
            Ventil2: { type: 'channel', common: { name: 'Ventil 2' }, native: {} },
            'Pumpen.Pumpe1': { type: 'channel', common: { name: 'Pumpe1' }, native: {} },
            'Pumpen.Pumpe1.Anzeigen.Status': { type: 'state', common: { name: 'Pumpe 1 Status' }, native: {} },
            'Pumpen.Pumpe2': { type: 'channel', common: { name: 'Pumpe2' }, native: {} },
        };
        const logs = [];
        const adapter = {
            namespace: 'beregnungswerk.0',
            config: {
                events: [{ sprinkleName: 'Test1' }, { sprinkleName: 'Ventil2' }],
                pumpEvents: [{ sprinkleName: 'Gartenpumpe' }, { sprinkleName: '' }],
            },
            getObjectAsync: async (id) => objects[id] || null,
            getObjectListAsync: async () => ({
                rows: Object.keys(objects).map((id) => ({ id: `beregnungswerk.0.${id}` })),
            }),
            extendObjectAsync: async (id, patch) => {
                objects[id].common.name = patch.common.name;
                if (patch.native) objects[id].native = Object.assign({}, objects[id].native, patch.native);
            },
            log: { info: (msg) => logs.push(msg) },
        };

        const erste = await syncKanalAnzeigenamen(adapter);
        expect(erste.geaendert).to.equal(6);
        expect(objects.Ventil1.common.name).to.equal('Test1');
        expect(objects['Ventil1.Konfig.Bewaesserungsdauer'].common.name).to.equal('Test1 Dauer');
        expect(objects['SchleifenSteuerung.Ventil1'].common.name).to.equal('Test1 in Schleife');
        expect(objects.Ventil2.common.name).to.equal('Ventil2');
        expect(objects['Pumpen.Pumpe1'].common.name).to.equal('Gartenpumpe');
        expect(objects['Pumpen.Pumpe1.Anzeigen.Status'].common.name).to.equal('Gartenpumpe Status');
        expect(objects['Pumpen.Pumpe2'].common.name).to.equal('Pumpe2');

        const zweite = await syncKanalAnzeigenamen(adapter);
        expect(zweite.geaendert).to.equal(0);
        expect(logs).to.deep.equal([
            'Objektname Ventil1: Test1',
            'Objektname Ventil2: Ventil2',
            'Objektname Pumpen.Pumpe1: Gartenpumpe',
        ]);
    });
});
