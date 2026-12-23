// Programma dai luoghi reali di OpenStreetMap: logica pura (gli orari arrivano da una funzione iniettata).
import { PRICE_INDEX, REGION_PRICE_INDEX } from '#lib/data/price-index.ts';
import { regionOf } from '#lib/data/regions.ts';

export type PlaceKind = 'museum' | 'paid' | 'sight' | 'viewpoint' | 'park' | 'worship' | 'market' | 'restaurant' | 'cafe' | 'bar' | 'show';

export type Place = {
	id: string;
	name: string;
	kind: PlaceKind;
	lat: number;
	lon: number;
	/** notorietà: wikidata/wikipedia/sito/orari */
	rank: number;
	cuisine?: string;
	/** orari OpenStreetMap (opening_hours) */
	oh?: string;
	web?: string;
	wd?: string;
	area?: string;
	free?: 1;
	fee?: 1;
};

export type PlanItem = { t: string; k: 'v' | 'r' | 'e'; x: string; z: string; n: string; c: number; h: number; src?: string; oh?: string };
export type PlanDayIn = { date: string; a?: number; b?: number };
export type PlanIn = { style: number; cc?: string; days: PlanDayIn[]; used: string[]; allowance: number | null };
/** true aperto, false chiuso, null orari sconosciuti */
export type IsOpen = (p: Place, date: string, hour: number) => boolean | null;

const VISIT: PlaceKind[] = ['museum', 'paid', 'sight', 'viewpoint', 'park', 'worship', 'market'];
const FREEISH: PlaceKind[] = ['sight', 'viewpoint', 'park', 'worship', 'market'];
const EVENING: PlaceKind[] = ['bar', 'show', 'viewpoint'];

// Costi tipici in Italia (€ a persona) per stile: Zaino in spalla, Tranquilla, Luxury. Scalati con l'indice prezzi del Paese.
const COST: Record<string, number[]> = {
	museum: [12, 14, 18],
	paid: [15, 18, 25],
	show: [20, 35, 70],
	bar: [6, 9, 18],
	lunch: [12, 22, 55],
	dinner: [15, 30, 80],
	cafe: [6, 8, 14]
};
const DURATION: Record<PlaceKind, number> = { museum: 120, paid: 150, sight: 60, viewpoint: 40, park: 60, worship: 40, market: 60, restaurant: 75, cafe: 40, bar: 60, show: 120 };
const LABEL: Record<PlaceKind, string> = {
	museum: 'Museo',
	paid: 'Attrazione',
	sight: 'Luogo storico',
	viewpoint: 'Punto panoramico',
	park: 'Parco',
	worship: 'Luogo di culto',
	market: 'Mercato',
	restaurant: 'Ristorante',
	cafe: 'Caffè',
	bar: 'Locale',
	show: 'Spettacolo'
};

export const priceIndex = (cc?: string) => (cc ? (PRICE_INDEX[cc] ?? REGION_PRICE_INDEX[regionOf(cc)] ?? 1) : 1);

/** Costo stimato a persona di un luogo */
export function costOf(p: Place, style: number, cc?: string, meal?: 'lunch' | 'dinner'): number {
	const s = Math.max(0, Math.min(2, style));
	const idx = priceIndex(cc);
	let base = 0;
	if (p.kind === 'restaurant') base = COST[meal ?? 'dinner'][s];
	else if (p.kind === 'cafe') base = COST.cafe[s];
	else if (p.kind === 'bar') base = COST.bar[s];
	else if (p.kind === 'show') base = COST.show[s];
	else if (p.kind === 'museum') base = p.free ? 0 : COST.museum[s];
	else if (p.kind === 'paid') base = p.free ? 0 : COST.paid[s];
	else base = p.fee ? COST.museum[s] : 0;
	return Math.round(base * idx);
}

const rad = (d: number) => (d * Math.PI) / 180;
export function kmBetween(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
	const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}
const hh = (h: number) => String(Math.floor(h) % 24).padStart(2, '0') + ':' + (h % 1 >= 0.5 ? '30' : '00');

function note(p: Place, meal?: boolean) {
	const bits: string[] = [];
	if (p.kind === 'restaurant' && p.cuisine) bits.push('Cucina ' + p.cuisine);
	else if (!meal) bits.push(LABEL[p.kind]);
	if (p.oh) bits.push('orari: ' + p.oh.replace(/;\s*/g, '; ').slice(0, 90));
	else bits.push('orari da verificare');
	return bits.join(' · ').slice(0, 220);
}

function toItem(p: Place, t: number, k: PlanItem['k'], style: number, cc?: string, meal?: 'lunch' | 'dinner'): PlanItem {
	return {
		t: hh(t),
		k,
		x: p.name,
		z: p.area ?? '',
		n: note(p, !!meal),
		c: costOf(p, style, cc, meal),
		h: DURATION[p.kind],
		...(p.web ? { src: p.web } : {}),
		...(p.oh ? { oh: p.oh } : {})
	};
}

const SLOTS: [number, 'v' | 'r' | 'e', 'lunch' | 'dinner' | null][] = [[9, 'v', null], [11, 'v', null], [13, 'r', 'lunch'], [15, 'v', null], [17.5, 'v', null], [19.5, 'r', 'dinner'], [21.5, 'e', null]];

/**
 * Costruisce i giorni con luoghi vicini tra loro, aperti all'ora prevista e dentro al tetto di spesa giornaliero.
 * Ogni giorno parte dal luogo più noto non ancora usato e prosegue con i più vicini.
 */
export function planFromPlaces(places: Place[], r: PlanIn, isOpen: IsOpen = () => null) {
	const used = new Set(r.used.map((x) => x.toLowerCase()));
	const pool = places.filter((p) => !used.has(p.name.toLowerCase()));
	const take = (p: Place) => {
		used.add(p.name.toLowerCase());
	};
	const free = (p: Place) => !used.has(p.name.toLowerCase());

	return r.days.map((d) => {
		const from = d.a ?? 0,
			to = d.b != null ? 14.5 : 24;
		let budget = r.allowance ?? Infinity;
		const voci: PlanItem[] = [];
		const visits = pool.filter((p) => VISIT.includes(p.kind) && free(p)).sort((a, b) => b.rank - a.rank);
		let anchor: Place | undefined = visits[0];
		let here: { lat: number; lon: number } | undefined = anchor;
		const pick = (kinds: PlaceKind[], hour: number, meal: 'lunch' | 'dinner' | null) => {
			const all = pool
				.filter((p) => kinds.includes(p.kind) && free(p) && isOpen(p, d.date, hour + 0.25) !== false)
				.map((p) => ({ p, cost: costOf(p, r.style, r.cc, meal ?? undefined), score: (here ? kmBetween(here, p) : 0) - p.rank * 0.35 }));
			const fit = all.filter((c) => c.cost === 0 || c.cost <= budget).sort((a, b) => a.score - b.score)[0];
			if (fit || !meal) return fit ?? null;
			// un pasto non salta mai: se nulla sta nel tetto, il più economico e vicino
			return all.sort((a, b) => a.cost - b.cost || a.score - b.score)[0] ?? null;
		};
		for (const [h, k, meal] of SLOTS) {
			if (h < from || h > to) continue;
			let c: { p: Place; cost: number } | null;
			if (k === 'r') c = pick(r.style === 0 || budget < costOf({ kind: 'restaurant' } as Place, r.style, r.cc, meal ?? undefined) ? ['restaurant', 'cafe'] : ['restaurant'], h, meal);
			else if (k === 'e') c = pick(EVENING, h, null);
			else {
				// con budget stretto si preferiscono i luoghi gratuiti
				const tight = budget !== Infinity && budget < costOf({ kind: 'museum' } as Place, r.style, r.cc) * 2;
				// il luogo più noto entra nella prima fascia in cui è aperto e dentro al tetto di spesa
				const first: { p: Place; cost: number } | null = anchor && free(anchor) && isOpen(anchor, d.date, h + 0.25) !== false ? { p: anchor, cost: costOf(anchor, r.style, r.cc) } : null;
				c = first && (first.cost === 0 || first.cost <= budget) ? first : ((tight ? pick(FREEISH, h, null) : null) ?? pick(VISIT, h, null));
			}
			if (!c) continue;
			take(c.p);
			budget -= c.cost;
			if (k === 'v') here = c.p;
			if (!anchor) anchor = c.p;
			voci.push(toItem(c.p, h, k, r.style, r.cc, meal ?? undefined));
		}
		const short = anchor ? anchor.name.split(/\s+[-–—|:(]\s*/)[0].split(' ').slice(0, 4).join(' ') : '';
		const tema = short ? `Intorno a ${short}` : '';
		return { tema, voci };
	});
}

/** Alternativa dello stesso tipo, vicina alla voce sostituita */
export function alternative(places: Place[], item: { x: string; k: 'v' | 'r' | 'e'; t: string }, date: string, style: number, cc: string | undefined, avoid: string[], isOpen: IsOpen = () => null) {
	const no = new Set([...avoid, item.x].map((s) => s.toLowerCase()));
	const cur = places.find((p) => p.name === item.x);
	const kinds: PlaceKind[] = item.k === 'r' ? (cur?.kind === 'cafe' ? ['cafe', 'restaurant'] : ['restaurant']) : item.k === 'e' ? EVENING : cur ? (FREEISH.includes(cur.kind) ? FREEISH : VISIT) : VISIT;
	const [hStr, mStr] = item.t.split(':');
	const hour = +hStr + (+mStr || 0) / 60;
	const meal = item.k === 'r' ? (hour < 16 ? 'lunch' : 'dinner') : undefined;
	const best = places
		.filter((p) => kinds.includes(p.kind) && !no.has(p.name.toLowerCase()) && isOpen(p, date, hour + 0.25) !== false)
		.map((p) => ({ p, s: (cur ? kmBetween(cur, p) : 0) - p.rank * 0.35 }))
		.sort((a, b) => a.s - b.s)[0];
	return best ? toItem(best.p, hour, item.k, style, cc, meal) : null;
}
