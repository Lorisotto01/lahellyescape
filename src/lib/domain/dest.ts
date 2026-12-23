// Destinazioni, distanze e fusi orari (porting di legacy/app.js)
import { geoDistance } from 'd3-geo';
import { D, FROM_DEFAULT } from '#lib/data/destinations.ts';
import type { Destination, LonLat, Trip, Day } from './types.ts';
import { paese } from './util.ts';

/** Una città qualsiasi ha id "x:Nome|CC|lat|lon"; le vecchie tappe libere solo "x:Nome" */
export const dest = (id: string): Destination => {
	const d = D.find((d) => d.id === id);
	if (d) return d;
	const [n, cc, a, o] = String(id).replace(/^x:/, '').split('|');
	return { id, n, cc, p: cc ? paese(cc) : '', lat: a ? +a : null, lon: o ? +o : null, c: 95, s: 'city', plug: '', act: [], free: 1 };
};
export const cityId = (n: string, cc: string, lat: number, lon: number) => 'x:' + [n, cc, lat, lon].join('|');
export const inf = (t: Pick<Trip, 'info'>, id: string): Destination => ({ ...dest(id), ...((t.info || {})[id] || {}) });
export const pt = (id: string): LonLat | null => {
	const d = dest(id);
	return d.lat == null || d.lon == null ? null : [d.lon, d.lat];
};
export const fromPt = (t: Pick<Trip, 'fp' | 'from'>): LonLat => t.fp || FROM_DEFAULT[t.from] || FROM_DEFAULT.Roma;
export const km = (a: LonLat | null | undefined, b: LonLat | null | undefined) => (a && b ? geoDistance(a, b) * 6371 : 0);
export const legs = (fp: LonLat, ids: string[]): LonLat[] => {
	const p = [fp, ...ids.map(pt).filter((x): x is LonLat => !!x)];
	return p.length > 1 ? [...p, p[0]] : p;
};
export const sumKm = (p: LonLat[]) => p.slice(1).reduce((s, q, i) => s + km(p[i], q), 0);
export const stopsOf = (t: Pick<Trip, 'days'>) =>
	t.days.reduce<{ s: string; n: number; i: number }[]>((a, d: Day, i) => {
		const l = a[a.length - 1];
		if (l && l.s === d.s) l.n++;
		else a.push({ s: d.s, n: 1, i });
		return a;
	}, []);
export const offs = (tz: string) => {
	const n = new Date();
	const f = (z: string) => new Date(n.toLocaleString('en-US', { timeZone: z }));
	return Math.round((+f(tz) - +f('Europe/Rome')) / 18e5) / 2;
};
export const offOf = (id: string, p: LonLat | null) => {
	try {
		const d = dest(id);
		if (d.tz) return offs(d.tz);
	} catch {
		/* fuso non valido */
	}
	return p ? Math.round(p[0] / 15) - 1 : 0;
};
/** Nome del paese leggibile (vuoto se è il segnaposto "usa questo nome") */
export const countryLabel = (d: Destination) => (d.p === 'usa questo nome' ? '' : d.p);
