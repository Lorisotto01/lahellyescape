// Ricerca fra tutte le città del mondo (porting di find() di legacy/app.js)
import { D } from '#lib/data/destinations.ts';
import type { CityHit } from './types.ts';
import { cityId } from './dest.ts';
import { norm, paese } from './util.ts';

export type City = { n: string; cc: string; a: number; o: number; k: string; k2: string; alt?: string };

let CITY: City[] = [];
let loading: Promise<City[]> | null = null;

/** Converte il CSV (nome;paese;lat;lon;altro) escludendo i doppioni delle mete curate */
export function parseCities(csv: string): City[] {
	return csv
		.split('\n')
		.slice(1)
		.map((l) => {
			const [n, cc, a, o, alt] = l.replace(/\r$/, '').split(';');
			return { n, cc, a: +a, o: +o, k: norm(n || ''), k2: alt ? norm(alt) : '', ...(alt ? { alt } : {}) };
		})
		.filter((c) => c.n && !isNaN(c.a) && !D.some((d) => Math.abs(d.lat! - c.a) < 0.12 && Math.abs(d.lon! - c.o) < 0.12));
}

/** Carica cities.csv una sola volta (in modo lazy) */
export function loadCities(fetcher: typeof fetch = fetch, url = '/cities.csv'): Promise<City[]> {
	loading ||= fetcher(url)
		.then((r) => (r.ok ? r.text() : ''))
		.then((x) => (CITY = parseCities(x)))
		.catch(() => (CITY = []));
	return loading;
}
export const citiesLoaded = () => CITY.length > 0;
export const setCities = (c: City[]) => (CITY = c);

export function find(q: string, max = 8): CityHit[] {
	q = norm(q.trim());
	if (!q) return [];
	const [a, b] = q.split(',').map((s) => s.trim());
	const out: CityHit[] = D.filter((d) => norm(d.n + ' ' + d.p).includes(a)).map((d) => ({ id: d.id, n: d.n, p: d.p, pt: [d.lon!, d.lat!] }));
	const ok = (c: City) => !b || norm(paese(c.cc)).startsWith(b),
		add = (c: City) => out.push({ id: cityId(c.n, c.cc, c.a, c.o), n: c.n, p: paese(c.cc), pt: [c.o, c.a], cc: c.cc, ...(c.alt ? { alt: c.alt } : {}) });
	const late: City[] = [];
	for (const c of CITY) {
		if (out.length >= max) break;
		if ((c.k.startsWith(a) || c.k2.startsWith(a)) && ok(c)) add(c);
		else if (late.length < max && c.k.includes(a) && ok(c)) late.push(c);
	}
	for (const c of late) {
		if (out.length >= max) break;
		add(c);
	}
	return out.slice(0, max);
}

/** Le città più popolose di un paese (il CSV è ordinato per popolazione): usate per le preferenze per paese */
export function topCities(cc: string, n = 3): CityHit[] {
	return CITY.filter((c) => c.cc === cc)
		.slice(0, n)
		.map((c) => ({ id: cityId(c.n, c.cc, c.a, c.o), n: c.n, p: paese(c.cc), pt: [c.o, c.a] as [number, number], cc: c.cc }));
}

/** Elenco dei paesi presenti (codice, nome italiano), ordinato per nome */
export function countries(): { cc: string; name: string }[] {
	const seen = new Set(CITY.map((c) => c.cc));
	return [...seen].map((cc) => ({ cc, name: paese(cc) })).sort((a, b) => a.name.localeCompare(b.name, 'it'));
}

/**
 * Città reali entro una fascia di distanza dal punto di partenza, in ordine di popolazione (il CSV è già ordinato):
 * permettono a «Pensaci tu» di proporre anche mete vicine ed economiche, Italia compresa.
 */
export function nearbyCities(from: [number, number], minKm: number, maxKm: number, limit = 150): CityHit[] {
	const out: CityHit[] = [];
	const rad = (d: number) => (d * Math.PI) / 180;
	for (const c of CITY) {
		const h = Math.sin(rad(c.a - from[1]) / 2) ** 2 + Math.cos(rad(from[1])) * Math.cos(rad(c.a)) * Math.sin(rad(c.o - from[0]) / 2) ** 2;
		const k = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
		if (k < minKm || k > maxKm) continue;
		out.push({ id: cityId(c.n, c.cc, c.a, c.o), n: c.n, p: paese(c.cc), pt: [c.o, c.a], cc: c.cc });
		if (out.length >= limit) break;
	}
	return out;
}
