// Valutazione degli orari OpenStreetMap (formato opening_hours) lato server.
import OpeningHours from 'opening_hours';
import type { IsOpen, Place } from '#lib/domain/places.ts';

const cache = new Map<string, OpeningHours | null>();

function parse(oh: string, lat: number, lon: number, cc?: string): OpeningHours | null {
	const key = oh + '|' + (cc ?? '');
	if (cache.has(key)) return cache.get(key)!;
	let v: OpeningHours | null = null;
	try {
		v = new OpeningHours(oh, { lat: String(lat), lon: String(lon), address: { country_code: (cc ?? '').toLowerCase(), state: '' } });
	} catch {
		v = null; // orari scritti in modo non standard
	}
	if (cache.size > 5000) cache.clear();
	cache.set(key, v);
	return v;
}

/** Stato all'ora locale indicata (data ISO + ore decimali); null se non valutabile */
export function openAt(oh: string | undefined, date: string, hour: number, lat: number, lon: number, cc?: string): boolean | null {
	if (!oh) return null;
	const o = parse(oh, lat, lon, cc);
	if (!o) return null;
	const [y, m, d] = date.split('-').map(Number);
	const when = new Date(y, m - 1, d, Math.floor(hour), Math.round((hour % 1) * 60));
	try {
		return o.getState(when);
	} catch {
		return null;
	}
}

export const isOpenFor =
	(cc?: string): IsOpen =>
	(p: Place, date: string, hour: number) =>
		openAt(p.oh, date, hour, p.lat, p.lon, cc);
