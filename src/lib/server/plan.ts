// Schemi di input delle route /api/plan* e collegamento luoghi + orari
import { z } from 'zod';
import { alternative, planFromPlaces, type PlanItem } from '#lib/domain/places.ts';
import { isOpenFor, openAt } from './hours.ts';
import { placesNear } from './places.ts';

const City = z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180), cc: z.string().regex(/^[A-Z]{2}$/).optional() });
const Iso = z.string().regex(/^\d{4}-\d\d-\d\d$/);

export const PlanReq = z.object({
	city: City,
	style: z.number().int().min(0).max(2),
	days: z.array(z.object({ date: Iso, a: z.number().min(0).max(24).optional(), b: z.number().min(0).max(24).optional() })).min(1).max(5),
	used: z.array(z.string().max(160)).max(120).default([]),
	allowance: z.number().min(0).max(5000).nullable().default(null)
});
export const SwapReq = z.object({
	city: City,
	date: Iso,
	item: z.object({ x: z.string().min(1).max(160), k: z.enum(['v', 'r', 'e']), t: z.string().regex(/^\d{1,2}:\d\d$/) }),
	style: z.number().int().min(0).max(2),
	avoid: z.array(z.string().max(160)).max(120).default([])
});
export const CheckReq = z.object({
	city: City,
	date: Iso,
	items: z.array(z.object({ x: z.string().max(160), t: z.string().regex(/^\d{1,2}:\d\d$/), oh: z.string().max(300).optional() })).min(1).max(12)
});

export async function planDays(r: z.infer<typeof PlanReq>) {
	const places = await placesNear(r.city.lat, r.city.lon);
	const giorni = planFromPlaces(places, { style: r.style, cc: r.city.cc, days: r.days, used: r.used, allowance: r.allowance }, isOpenFor(r.city.cc));
	return { citta: null, giorni, luoghi: places.length };
}

export async function swapItem(r: z.infer<typeof SwapReq>): Promise<PlanItem | null> {
	const places = await placesNear(r.city.lat, r.city.lon);
	return alternative(places, r.item, r.date, r.style, r.city.cc, r.avoid, isOpenFor(r.city.cc));
}

const hourOf = (t: string) => {
	const [h, m] = t.split(':').map(Number);
	return h + (m || 0) / 60;
};

/** Verifica gli orari OpenStreetMap per l'ora prevista di ogni voce */
export function checkItems(r: z.infer<typeof CheckReq>) {
	return r.items.map((it, i) => {
		const s = openAt(it.oh, r.date, hourOf(it.t) + 0.25, r.city.lat, r.city.lon, r.city.cc);
		if (s === true) return { i, s: 'ok' as const, w: 'Aperto all’ora prevista secondo gli orari di OpenStreetMap.', u: '' };
		if (s === false) return { i, s: 'attenzione' as const, w: `Probabilmente chiuso a quell’ora: orari ${it.oh!.slice(0, 80)}.`, u: '' };
		return { i, s: 'ignoto' as const, w: it.oh ? 'Orari scritti in un formato non leggibile: controlla il sito ufficiale.' : 'Orari non presenti su OpenStreetMap: controlla il sito ufficiale.', u: '' };
	});
}
