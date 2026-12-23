// Modello dei costi a fasce (minimo / tipico / massimo) e vincolo di budget.
// Funziona offline con le stime dell'app; con i dati di Supabase (CostData) usa costi per paese e voli osservati.
import { IATA as IATA_OF, MULT } from '#lib/data/destinations.ts';
import { regionOf } from '#lib/data/regions.ts';
import { PRICE_INDEX, REGION_PRICE_INDEX } from '#lib/data/price-index.ts';
import type { Day, LonLat, Stop, Trip } from './types.ts';
import { dest, fromPt, km, pt, stopsOf } from './dest.ts';
import { sortD } from './plan.ts';

/** Sforamento massimo consentito sul budget indicato */
export const TOLERANCE = 50;

export type Band = { min: number; typ: number; max: number };

export type CostData = {
	/** costo giornaliero a persona per paese e stile: chiave "IT:1" */
	countryCosts: Map<string, Band>;
	/** fattore di correzione per città: chiave id dell'app (es. "tokyo") o "Nome|CC" */
	cityFactor: Map<string, number>;
	/** volo A/R a persona osservato: chiave "MIL:TYO" */
	flightBands: Map<string, Band>;
	/** calibrazione del modello a distanza: chiave "eu-s:as-e" */
	calibration: Map<string, number>;
	/** iata della città di partenza (se nota) per cercare le fasce osservate */
	originIata?: string;
};

export const EMPTY_COSTS: CostData = { countryCosts: new Map(), cityFactor: new Map(), flightBands: new Map(), calibration: new Map() };

const round = (n: number, step = 10) => Math.round(n / step) * step;
const ceilTo = (n: number, step = 50) => Math.ceil(n / step) * step;
export const band = (typ: number, minF = 0.75, maxF = 1.4): Band => ({ min: typ * minF, typ, max: typ * maxF });
export const addB = (a: Band, b: Band): Band => ({ min: a.min + b.min, typ: a.typ + b.typ, max: a.max + b.max });
export const mulB = (a: Band, k: number): Band => ({ min: a.min * k, typ: a.typ * k, max: a.max * k });
const ZERO: Band = { min: 0, typ: 0, max: 0 };

/** Codice paese di una meta (curata o libera) */
export function countryOf(id: string): string | undefined {
	const d = dest(id);
	if (d.cc) return d.cc;
	return CURATED_CC[id];
}
// Paese delle mete curate (non presente nella riga dati originale)
const CURATED_CC: Record<string, string> = {
	tokyo: 'JP', santorini: 'GR', marrakech: 'MA', newyork: 'US', bali: 'ID', cusco: 'PE', reykjavik: 'IS', sydney: 'AU', kyoto: 'JP', lisbona: 'PT', parigi: 'FR',
	londra: 'GB', istanbul: 'TR', petra: 'JO', dubai: 'AE', jaipur: 'IN', bangkok: 'TH', hanoi: 'VN', capetown: 'ZA', zanzibar: 'TZ', cairo: 'EG', sanfrancisco: 'US',
	messico: 'MX', cartagena: 'CO', rio: 'BR', buenosaires: 'AR', queenstown: 'NZ', borabora: 'PF'
};
export const curatedCountry = (id: string) => CURATED_CC[id];

const cityKey = (id: string) => {
	const d = dest(id);
	return d.free ? `${d.n}|${d.cc ?? ''}` : id;
};

/** Costo giornaliero a persona (alloggio, cibo, trasporti locali, attività, extra), voli esclusi */
export function dailyCost(id: string, style: number, data: CostData = EMPTY_COSTS, info?: Trip['info']): Band {
	const cc = countryOf(id);
	const f = data.cityFactor.get(cityKey(id)) ?? 1;
	const fromCountry = cc ? data.countryCosts.get(`${cc}:${style}`) : undefined;
	const d = dest(id);
	// Le mete curate hanno un costo verificato a mano: ha la precedenza sulla stima per paese
	if (!d.free) return band(d.c * (MULT[style] ?? 1));
	if (fromCountry) return mulB(fromCountry, f);
	// costo giornaliero salvato per la città (versioni precedenti), se presente
	const ai = info?.[id]?.c;
	if (ai) return band(ai * (MULT[style] ?? 1));
	// istantanea World Bank: base italiana dello stile × indice dei prezzi del paese
	if (cc) {
		const idx = PRICE_INDEX[cc] ?? REGION_PRICE_INDEX[regionOf(cc)] ?? 1;
		return mulB(band(BASE_ITALY[style] ?? BASE_ITALY[1], ...(BAND_FACTORS[style] ?? BAND_FACTORS[1])), idx * f);
	}
	return band(d.c * (MULT[style] ?? 1));
}

/** Costo giornaliero tipico a persona in Italia per stile (uguale al seed di lahelly.cost_model) */
export const BASE_ITALY = [72, 120, 264];
const BAND_FACTORS: [number, number][] = [[0.75, 1.35], [0.75, 1.4], [0.8, 1.6]];

/** Stima di un volo di sola andata a persona con il modello a distanza dell'app */
const legCost = (k: number) => (k > 600 ? 40 + 0.045 * k : 10 + 0.1 * k);

/** Volo andata e ritorno a persona tra due punti */
export function flightBand(from: LonLat, toId: string, style: number, data: CostData = EMPTY_COSTS, fromCc?: string): Band {
	const to = pt(toId);
	if (!to) return ZERO;
	const k = km(from, to);
	const iata = dest(toId).iata ?? IATA_OF[toId];
	const seen = data.originIata && iata ? data.flightBands.get(`${data.originIata.toUpperCase()}:${iata.toUpperCase()}`) : undefined;
	const lux = style === 2 ? 2 : 1;
	if (seen) return mulB(seen, lux);
	if (k <= 600) return mulB(band(legCost(k) * 2, 0.8, 1.5), 1); // treno/bus o volo breve
	const cal = data.calibration.get(`${regionOf(fromCc ?? 'IT')}:${regionOf(countryOf(toId))}`) ?? 1;
	return mulB(band(legCost(k) * 2 * cal, 0.7, 1.6), lux);
}

/** Costo complessivo di un viaggio con le tappe indicate, per tutte le persone */
export function tripBand(fp: LonLat, stops: Stop[], ppl: number, style: number, data: CostData = EMPTY_COSTS, info?: Trip['info'], fromCc?: string) {
	// voli: andata verso la prima tappa, spostamenti tra tappe, ritorno dall'ultima (metà A/R per tratta)
	const pts: (LonLat | null)[] = [fp, ...stops.map((s) => pt(s.s))];
	let flights = ZERO;
	if (stops.length === 1) flights = flightBand(fp, stops[0].s, style, data, fromCc);
	else if (stops.length > 1) {
		flights = mulB(flightBand(fp, stops[0].s, style, data, fromCc), 0.5);
		for (let i = 1; i < stops.length; i++) {
			const a = pts[i];
			if (a) flights = addB(flights, mulB(flightBand(a, stops[i].s, style, data, countryOf(stops[i - 1].s)), 0.5));
		}
		flights = addB(flights, mulB(flightBand(fp, stops[stops.length - 1].s, style, data, fromCc), 0.5));
	}
	flights = mulB(flights, ppl);
	const stay = stops.reduce((s, st) => addB(s, mulB(dailyCost(st.s, style, data, info), st.n * ppl)), ZERO);
	const total = addB(flights, stay);
	return { flights, stay, total };
}

export type Feasibility = { ok: boolean; min: number; typ: number; need: number; message: string };

/** La meta rientra nel budget? `need` è la cifra minima arrotondata ai 50 € */
export function feasibility(id: string, days: number, budget: number, fp: LonLat, ppl: number, style: number, data: CostData = EMPTY_COSTS, fromCc?: string): Feasibility {
	const b = tripBand(fp, [{ s: id, n: Math.max(1, days) }], ppl, style, data, undefined, fromCc).total;
	const need = ceilTo(b.min);
	const ok = !budget || b.min <= budget + TOLERANCE;
	const n = dest(id).n;
	return {
		ok,
		min: b.min,
		typ: b.typ,
		need,
		message: ok ? '' : `No, ciccio: per ${n} ti servono almeno ${need.toLocaleString('it-IT')} €`
	};
}

/** Ripartizione prevista del budget di un viaggio (sostituisce estimate() quando c'è un budget) */
export function plannedBreakdown(t: Trip, data: CostData = EMPTY_COSTS, fromCc?: string) {
	const S = stopsOf(t);
	const tb = tripBand(fromPt(t), S.map((s) => ({ s: s.s, n: s.n })), t.ppl, t.style, data, t.info, fromCc);
	const items = (f: (k: string) => boolean) => t.days.reduce((s, d) => s + d.items.reduce((a, i) => a + (f(i.k) ? +i.c || 0 : 0), 0), 0) * t.ppl;
	const stayTyp = tb.stay.typ;
	return {
		volo: round(tb.flights.typ),
		letto: round(stayTyp * 0.45),
		cibo: round(Math.max(items((k) => k === 'r') + 10 * (MULT[t.style] ?? 1) * t.days.length * t.ppl, stayTyp * 0.2)),
		mezzi: round(stayTyp * 0.1),
		att: round(items((k) => k !== 'r' && k !== 't')),
		extra: round(stayTyp * 0.08)
	};
}

export const totalOf = (b: Record<string, number>) => Object.values(b).reduce((s, x) => s + x, 0);

export type FitResult = { ok: boolean; total: number; over: number; changes: string[]; suggestion?: string };

/**
 * Riporta il viaggio entro budget + TOLERANCE.
 * Ordine: (1) alloggio ed extra alla fascia minima, (2) attività care → idee gratuite,
 * (3) ristoranti cari → tavole economiche, (4) se non basta suggerisce meno giorni.
 */
export function fitBudget(t: Trip, data: CostData = EMPTY_COSTS, fromCc?: string): FitResult {
	const changes: string[] = [];
	const limit = (t.budget ?? 0) + TOLERANCE;
	let b = plannedBreakdown(t, data, fromCc);
	// fascia minima di alloggio ed extra, una volta scelta, resta valida nei ricalcoli successivi
	let floor: { letto: number; extra: number } | null = null;
	const apply = () => {
		b = plannedBreakdown(t, data, fromCc);
		if (floor) Object.assign(b, floor);
		for (const k in b) t.bud[k] = { p: b[k as keyof typeof b], s: t.bud[k]?.s ?? 0 };
	};
	apply();
	if (!t.budget) return { ok: true, total: totalOf(b), over: 0, changes };
	const over = () => totalOf(b) - limit;

	const pricey = (k: (kind: string) => boolean) =>
		t.days
			.flatMap((d: Day) => d.items.filter((i) => k(i.k) && !i.me && (i.c || 0) > 0).map((i) => ({ d, i })))
			.sort((a, b) => (b.i.c || 0) - (a.i.c || 0));

	// 1) prima alloggio ed extra alla fascia minima: il programma con i luoghi reali resta intatto
	if (over() > 0) {
		const S = stopsOf(t);
		const tb = tripBand(fromPt(t), S.map((s) => ({ s: s.s, n: s.n })), t.ppl, t.style, data, t.info, fromCc);
		const lettoMin = round(tb.stay.min * 0.45),
			extraMin = round(tb.stay.min * 0.04);
		if (lettoMin < b.letto || extraMin < b.extra) {
			floor = { letto: lettoMin, extra: extraMin };
			apply();
			changes.push('Alloggio ed extra portati alla fascia più economica');
		}
	}
	// 2) poi attività a pagamento → alternative gratuite (passeggiate, belvedere, quartieri)
	for (const { d, i } of pricey((k) => k === 'v' || k === 'e')) {
		if (over() <= 0) break;
		const was = i.x;
		i.x = i.k === 'e' ? 'Passeggiata serale illuminata' : 'Centro storico a piedi';
		i.q = i.k === 'e' ? 'cosa vedere di sera' : 'centro storico';
		i.g = 1;
		i.n = `Al posto di «${was}», per restare nel budget`;
		i.c = 0;
		delete i.w;
		sortD(d);
		changes.push(`Sostituita «${was}» con un'alternativa gratuita`);
		apply();
	}
	// 3) infine ristoranti cari → tavola economica
	const m = MULT[t.style] ?? 1;
	for (const { i } of pricey((k) => k === 'r')) {
		if (over() <= 0) break;
		const cheap = Math.round(12 * Math.min(1, m));
		if ((i.c || 0) <= cheap) continue;
		const was = i.x;
		i.x = 'Street food o osteria di quartiere';
		i.q = 'ristoranti locali economici';
		i.g = 1;
		i.n = `Al posto di «${was}», per restare nel budget`;
		i.c = cheap;
		changes.push(`Sostituito «${was}» con una tavola economica`);
		apply();
	}
	const total = totalOf(b);
	const left = total - limit;
	if (left <= 0) return { ok: true, total, over: 0, changes };
	const perDay = (total - b.volo) / Math.max(1, t.days.length);
	const cut = Math.ceil(left / Math.max(1, perDay));
	return {
		ok: false,
		total,
		over: left,
		changes,
		suggestion: cut < t.days.length ? `Togli ${cut === 1 ? 'un giorno' : cut + ' giorni'} o scegli una meta più economica` : 'Scegli una meta più vicina o più economica'
	};
}

/** Tetto di spesa giornaliero a persona per attività e cibo, da passare alla generazione AI */
export function dailyAllowance(t: Trip, data: CostData = EMPTY_COSTS, fromCc?: string) {
	if (!t.budget) return null;
	const b = plannedBreakdown(t, data, fromCc);
	const fixed = b.volo + b.letto + b.mezzi + b.extra;
	const free = t.budget + TOLERANCE - fixed;
	return Math.max(0, Math.floor(free / Math.max(1, t.days.length * t.ppl)));
}

