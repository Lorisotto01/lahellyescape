import { describe, expect, it } from 'vitest';
import { FROM_DEFAULT } from '#lib/data/destinations.ts';
import { regionOf } from '#lib/data/regions.ts';
import { autoStops, build, estimate, fill } from './plan.ts';
import { feasibility, fitBudget, tripBand, TOLERANCE } from './budget.ts';
import { nearbyCities, parseCities, setCities, find } from './cities.ts';
import { stopsOf } from './dest.ts';
import { diff, hh, hr } from './util.ts';

const base = { from: 'Milano', fp: FROM_DEFAULT.Milano, date: '2027-04-10', ppl: 2, style: 1 };

describe('utilità', () => {
	it('formatta e confronta orari e date', () => {
		expect(hh(9)).toBe('09:00');
		expect(hh(17.5)).toBe('17:30');
		expect(hr('21:30')).toBe(21.5);
		expect(diff('2027-04-10', '2027-04-17')).toBe(7);
	});
});

describe('programma di base', () => {
	it('crea un giorno per ogni giorno di tappa e il ritorno', () => {
		const t = build({ ...base, stops: [{ s: 'tokyo', n: 5 }, { s: 'kyoto', n: 3 }] });
		expect(t.days).toHaveLength(8);
		expect(stopsOf(t).map((s) => [s.s, s.n])).toEqual([['tokyo', 5], ['kyoto', 3]]);
		expect(t.days[0].items[0].x).toBe('Volo Milano – Tokyo');
		expect(t.days.at(-1)!.items.some((i) => i.x.startsWith('Volo Kyoto – Milano'))).toBe(true);
		expect(t.name).toBe('Tokyo, Kyoto');
	});

	it('riempie tutte le fasce di una giornata intera senza ripetere luoghi nella tappa', () => {
		const t = build({ ...base, stops: [{ s: 'lisbona', n: 4 }] });
		const full = t.days[1];
		expect(full.items.filter((i) => i.k !== 't').length).toBe(7);
		const names = t.days.flatMap((d) => d.items.filter((i) => i.k !== 't' && !i.g).map((i) => i.x));
		expect(new Set(names).size).toBe(names.length);
	});

	it('fill non tocca i giorni in volo', () => {
		const t = build({ ...base, stops: [{ s: 'sydney', n: 6 }] });
		const fly = t.days.find((d) => d.fly);
		expect(fly).toBeDefined();
		const before = fly!.items.length;
		fill(t, [fly!]);
		expect(fly!.items.length).toBe(before);
	});

	it('stima come il modello originale (voli a distanza, soggiorno dal costo della meta)', () => {
		const t = build({ ...base, stops: [{ s: 'lisbona', n: 4 }] });
		const e = estimate(t);
		// 4 giorni × 95 €/giorno × 2 persone = 760 → letto 45%
		expect(e.letto).toBe(340);
		expect(e.cibo).toBe(230);
		expect(e.volo).toBeGreaterThan(200);
	});

	it('autoStops rispetta il filtro delle mete consentite', () => {
		const ok = new Set(['lisbona', 'parigi', 'londra', 'istanbul']);
		const s = autoStops('2027-05-01', 6, FROM_DEFAULT.Milano, (id) => ok.has(id), () => 0.3);
		expect(s.length).toBeGreaterThan(0);
		expect(s.every((x) => ok.has(x.s))).toBe(true);
		expect(s.reduce((a, x) => a + x.n, 0)).toBe(6);
	});
});

describe('budget a fasce', () => {
	it('blocca le mete intercontinentali con un budget di 100 € da Milano', () => {
		for (const id of ['tokyo', 'newyork', 'zanzibar', 'bali']) {
			const f = feasibility(id, 7, 100, FROM_DEFAULT.Milano, 1, 0);
			expect(f.ok).toBe(false);
			expect(f.need).toBeGreaterThan(100);
			expect(f.message).toMatch(/ti servono almeno/);
		}
	});

	it('Milano–Tokyo A/R non scende sotto una soglia realistica', () => {
		const b = tripBand(FROM_DEFAULT.Milano, [{ s: 'tokyo', n: 1 }], 1, 0);
		expect(b.flights.min).toBeGreaterThan(500);
	});

	it('consente le mete vicine con un budget adeguato', () => {
		expect(feasibility('lisbona', 4, 1500, FROM_DEFAULT.Milano, 2, 1).ok).toBe(true);
	});

	it('fitBudget porta il viaggio entro budget + 50 € oppure propone una soluzione', () => {
		const t = build({ ...base, stops: [{ s: 'parigi', n: 5 }], budget: 1700 });
		const r = fitBudget(t);
		if (r.ok) expect(r.total).toBeLessThanOrEqual(1700 + TOLERANCE);
		else expect(r.suggestion).toBeTruthy();
		const tiny = build({ ...base, stops: [{ s: 'parigi', n: 5 }], budget: 300 });
		const r2 = fitBudget(tiny);
		expect(r2.ok).toBe(false);
		expect(r2.suggestion).toMatch(/Zaino|nott|meta/);
	});
});

describe('città e regioni', () => {
	it('trova le città del CSV e le mete curate', () => {
		setCities(parseCities('nome;paese;lat;lon;altro\nPechino;CN;39.91;116.40;Beijing\nPorto;PT;41.15;-8.61;\n'));
		expect(find('pech')[0].n).toBe('Pechino');
		expect(find('beij')[0].n).toBe('Pechino');
		expect(find('tok')[0].id).toBe('tokyo');
	});
	it('assegna le macro-aree', () => {
		expect(regionOf('IT')).toBe('eu-s');
		expect(regionOf('JP')).toBe('as-e');
		expect(regionOf('TZ')).toBe('af-e');
	});
});

describe('budget basso, mete vicine', () => {
	it('con 200 € per 1 notte in 2 da Roma c’è almeno una città italiana raggiungibile in treno', () => {
		setCities(parseCities('nome;paese;lat;lon;altro\nNapoli;IT;40.85;14.27;\nFirenze;IT;43.77;11.25;\nOrvieto;IT;42.72;12.11;\n'));
		const roma = FROM_DEFAULT.Roma;
		const near = nearbyCities(roma, 60, 3300);
		expect(near.map((c) => c.n)).toEqual(['Napoli', 'Firenze', 'Orvieto']);
		const zaino = near.filter((c) => feasibility(c.id, 2, 200, roma, 2, 0).ok);
		expect(zaino.length).toBeGreaterThan(0);
	});
	it('una notte conta un solo alloggio', () => {
		const b2 = tripBand(FROM_DEFAULT.Roma, [{ s: 'lisbona', n: 2 }], 1, 1).lodging.typ;
		const b3 = tripBand(FROM_DEFAULT.Roma, [{ s: 'lisbona', n: 3 }], 1, 1).lodging.typ;
		// 2 giorni = 1 notte, 3 giorni = 2 notti: ogni notte vale il 45% del costo giornaliero
		expect(Math.round(b2)).toBe(Math.round(95 * 0.45));
		expect(Math.round(b3)).toBe(Math.round(95 * 0.45 * 2));
	});
	it('il budget conta solo voli e alloggio, il resto è stimato a parte', () => {
		const b = tripBand(FROM_DEFAULT.Roma, [{ s: 'lisbona', n: 4 }], 2, 1);
		expect(Math.round(b.total.typ)).toBe(Math.round(b.flights.typ + b.lodging.typ));
		expect(b.extras.typ).toBeGreaterThan(0);
	});
});
