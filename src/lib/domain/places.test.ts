import { describe, expect, it } from 'vitest';
import { alternative, costOf, planFromPlaces, type Place } from './places.ts';

// Luoghi sintetici intorno a Lisbona
const P = (id: string, name: string, kind: Place['kind'], dLat: number, dLon: number, extra: Partial<Place> = {}): Place => ({
	id,
	name,
	kind,
	lat: 38.71 + dLat,
	lon: -9.14 + dLon,
	rank: 1,
	...extra
});
const places: Place[] = [
	P('a', 'Castello di São Jorge', 'sight', 0.004, 0.0, { rank: 5 }),
	P('b', 'Miradouro da Graça', 'viewpoint', 0.006, 0.002),
	P('c', 'Museu do Fado', 'museum', 0.001, 0.004, { rank: 3, oh: 'Tu-Su 10:00-18:00' }),
	P('d', 'Sé di Lisbona', 'worship', 0.0, 0.002, { rank: 3 }),
	P('e', 'Torre di Belém', 'museum', -0.015, -0.07, { rank: 5 }),
	P('f', 'Jardim da Estrela', 'park', 0.003, -0.02),
	P('g', 'Tasca do Chico', 'restaurant', 0.002, -0.004, { cuisine: 'portuguese' }),
	P('h', 'Cervejaria Ramiro', 'restaurant', 0.01, 0.0, { cuisine: 'seafood' }),
	P('i', 'A Brasileira', 'cafe', 0.0, -0.003),
	P('j', 'Pavilhão Chinês', 'bar', 0.005, -0.006),
	P('k', 'Mercado da Ribeira', 'market', -0.004, -0.005)
];
// lunedì: il Museu do Fado è chiuso (Tu-Su)
const closedMonday = (p: Place, date: string) => (p.oh ? new Date(date + 'T12:00:00').getDay() !== 1 : null);

describe('programma da luoghi reali', () => {
	it('riempie le fasce di una giornata intera senza ripetere luoghi', () => {
		const [g] = planFromPlaces(places, { style: 1, cc: 'PT', days: [{ date: '2027-04-13' }], used: [], allowance: null });
		expect(g.voci.length).toBe(7);
		expect(new Set(g.voci.map((v) => v.x)).size).toBe(7);
		expect(g.voci.filter((v) => v.k === 'r').length).toBe(2);
		expect(g.tema).toMatch(/^Intorno a /);
	});

	it('parte dal luogo più noto e salta quelli chiusi', () => {
		const [g] = planFromPlaces(places, { style: 1, cc: 'PT', days: [{ date: '2027-04-12' }], used: [], allowance: null }, closedMonday);
		expect(['Castello di São Jorge', 'Torre di Belém']).toContain(g.voci[0].x);
		expect(g.voci.some((v) => v.x === 'Museu do Fado')).toBe(false);
	});

	it('rispetta i giorni parziali e i luoghi già usati', () => {
		const [g] = planFromPlaces(places, { style: 1, cc: 'PT', days: [{ date: '2027-04-13', a: 16 }], used: ['Castello di São Jorge'], allowance: null });
		expect(g.voci.every((v) => +v.t.slice(0, 2) >= 16)).toBe(true);
		expect(g.voci.some((v) => v.x === 'Castello di São Jorge')).toBe(false);
	});

	it('con un tetto di spesa basso preferisce i luoghi gratuiti', () => {
		const [g] = planFromPlaces(places, { style: 1, cc: 'PT', days: [{ date: '2027-04-13' }], used: [], allowance: 20 });
		const visits = g.voci.filter((v) => v.k === 'v');
		expect(visits.every((v) => v.c === 0)).toBe(true);
		// i pasti non saltano mai: oltre il tetto entra solo l'opzione più economica (un caffè)
		const meals = g.voci.filter((v) => v.k === 'r');
		expect(meals).toHaveLength(2);
		expect(g.voci.reduce((s, v) => s + v.c, 0)).toBeLessThanOrEqual(20 + Math.min(...meals.map((m) => m.c)));
	});

	it('i costi scalano con stile e Paese', () => {
		const r = places[6];
		expect(costOf(r, 2, 'PT', 'dinner')).toBeGreaterThan(costOf(r, 0, 'PT', 'dinner'));
		expect(costOf(r, 1, 'CH', 'dinner')).toBeGreaterThan(costOf(r, 1, 'IN', 'dinner'));
		expect(costOf(places[1], 1, 'PT')).toBe(0);
	});

	it('propone un’alternativa dello stesso tipo', () => {
		const v = alternative(places, { x: 'Tasca do Chico', k: 'r', t: '19:30' }, '2027-04-13', 1, 'PT', []);
		expect(v?.k).toBe('r');
		expect(v?.x).not.toBe('Tasca do Chico');
	});
});
