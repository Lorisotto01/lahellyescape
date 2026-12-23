// Carica da Supabase i dati del modello dei costi (costi per paese, voli osservati, calibrazione).
// Senza Supabase restituisce i dati vuoti e il dominio usa l'istantanea World Bank inclusa nell'app.
import { EMPTY_COSTS, type Band, type CostData } from '#lib/domain/budget.ts';
import { supabase } from './supabase.ts';

const cache = new Map<string, Promise<CostData>>();

export function loadCosts(originIata?: string): Promise<CostData> {
	const key = (originIata || '').toUpperCase();
	let p = cache.get(key);
	if (!p) {
		p = fetchCosts(key).catch(() => ({ ...EMPTY_COSTS, originIata: key || undefined }));
		cache.set(key, p);
	}
	return p;
}

async function fetchCosts(origin: string): Promise<CostData> {
	const db = supabase();
	if (!db) return { ...EMPTY_COSTS, originIata: origin || undefined };
	const [cc, fb, cal, cf] = await Promise.all([
		db.from('country_costs').select('country_code, style, daily_min, daily_typ, daily_max').limit(1000),
		origin ? db.from('flight_bands').select('origin, destination, price_min, price_typ, price_max').eq('origin', origin).limit(1000) : Promise.resolve({ data: [], error: null }),
		db.from('flight_calibration').select('origin_region, dest_region, factor').limit(1000),
		db.from('cities').select('name, country_code, curated_id, cost_factor').neq('cost_factor', 1).limit(1000)
	]);
	const band = (a: unknown, b: unknown, c: unknown): Band => ({ min: Number(a), typ: Number(b), max: Number(c) });
	return {
		countryCosts: new Map((cc.data ?? []).map((r) => [`${r.country_code}:${r.style}`, band(r.daily_min, r.daily_typ, r.daily_max)])),
		flightBands: new Map((fb.data ?? []).map((r) => [`${r.origin}:${r.destination}`, band(r.price_min, r.price_typ, r.price_max)])),
		calibration: new Map((cal.data ?? []).map((r) => [`${r.origin_region}:${r.dest_region}`, Number(r.factor)])),
		cityFactor: new Map((cf.data ?? []).map((r) => [r.curated_id || `${r.name}|${r.country_code}`, Number(r.cost_factor)])),
		originIata: origin || undefined
	};
}
