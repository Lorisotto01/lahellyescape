// Programma di base, sempre completo (porting fedele di legacy/app.js)
import { D, FROM_DEFAULT, GEN, MULT, RIST } from '#lib/data/destinations.ts';
import type { Day, Draft, Item, ItemKind, LonLat, Stop, Trip } from './types.ts';
import { dest, fromPt, inf, km, legs, offOf, pt, stopsOf } from './dest.ts';
import { EU_SCHENGEN } from './packing-data.ts';
import { day, g$, hh, hr, uid } from './util.ts';

const SLOT: [number, ItemKind][] = [[9, 'v'], [11, 'v'], [13, 'r'], [15, 'v'], [17.5, 'v'], [19.5, 'r'], [21.5, 'e']];
const EVE = /\bcena\b|serat|serale|tramonto|sera\b|notte|musical|fado|samba|tango|izakaya|marionette/i;

export const sortD = (d: Day) => d.items.sort((a, b) => hr(a.t) - hr(b.t));
export const leg = (a: string, b: string, k: number) => {
	const fly = k > 600,
		h = k ? (fly ? k / 820 + 0.6 : k / 110 + 0.5) : 2;
	return { fly, h, x: (fly ? 'Volo ' : 'Trasferimento ') + a + ' – ' + b };
};

type Opt = { x: string; c?: number; n?: string; z?: string; g?: 1; q?: string };

/** Completa ogni fascia oraria libera senza ripetere luoghi nella stessa tappa */
export function fill(t: Trip, ds: Day[], redo?: string[]) {
	ds.forEach((d) => {
		if (d.fly) return;
		const D0 = inf(t, d.s),
			same = t.days.filter((x) => x.s === d.s),
			used = new Set(same.flatMap((x) => x.items.map((i) => i.x)));
		if (redo) redo.forEach((x) => used.add(x));
		const A: Opt[] = D0.act.filter((a) => !used.has(a.x)),
			R: Opt[] = (RIST[d.s] || []).filter((r) => !used.has(r.x)).sort((a, b) => a.c - b.c),
			m = MULT[t.style] ?? 1;
		const gen = (k: 'v' | 'r' | 'e'): Opt => {
			const L = GEN[k].map((g) => g.split('|'));
			let g = L.find((g) => !used.has(g[0]));
			if (!g) {
				const c = (n: string) => same.reduce((s, x) => s + x.items.filter((i) => i.x === n).length, 0);
				g = L.sort((a, b) => c(a[0]) - c(b[0]))[0];
			}
			return { x: g[0], q: g[1], n: 'Idea da scegliere sulla mappa', g: 1, c: k === 'r' ? Math.round(D0.c * 0.13 * m) : 0 };
		};
		const a = d.a ?? 0,
			b = d.b ?? 24;
		SLOT.forEach(([h, k]) => {
			if (h < a || h > b || d.items.some((i) => i.k !== 't' && Math.abs(hr(i.t) - h) < (d.ai && (k !== 'r' || i.k === 'r') ? 2.7 : 1))) return;
			let o: Opt;
			if (k === 'r') o = (h < 16 ? R.shift() : R.pop()) || gen('r');
			else {
				const e = h >= 17,
					j = A.findIndex((x) => EVE.test(x.x) === e);
				o = j >= 0 ? A.splice(j, 1)[0] : h === 21.5 ? gen('e') : A.length && h < 17 ? A.shift()! : gen('v');
			}
			used.add(o.x);
			d.items.push({ t: hh(h), k, x: o.x, c: o.c || 0, n: o.n || '', z: o.z || '', ...(o.g ? { g: 1 as const, q: o.q } : {}) });
		});
		if (!d.items.some((i) => i.k !== 't') && a >= 20)
			d.items.push({ t: hh(Math.min(a, 22)), k: 'r', x: 'Cena leggera vicino all’hotel', q: 'ristoranti aperti tardi', g: 1, n: 'Dopo il check-in', c: Math.round(D0.c * 0.1 * m) });
		sortD(d);
	});
}

/** Spostamento, orario locale d'arrivo e giorni disponibili */
export function arrive(days: Day[], id: string, prev: string, prevPt: LonLat, offPrev: number) {
	const p = pt(id),
		L = leg(prev, dest(id).n, km(prevPt, p)),
		arr = 9 + L.h + (offOf(id, p) - offPrev),
		next = arr >= 24 && days.length > 1;
	const at = hh(((Math.round(arr * 2) / 2) % 24 + 24) % 24);
	days[0].items.unshift({ t: '09:00', k: 't', x: L.x, c: 0, n: `Circa ${Math.max(1, Math.round(L.h))} h, arrivo stimato alle ${at} ora locale${arr >= 24 ? ' del giorno dopo' : ''}` });
	if (next) {
		days[0].fly = 1;
		days[0].items.push({ t: '20:00', k: 't', x: 'Notte in volo', n: 'Regola l’orologio sull’ora di arrivo e riposa', c: 0 });
		days[1].a = Math.max(9, arr - 24 + 2);
	} else days[0].a = Math.min(22, Math.max(0, arr + (L.fly ? 2 : 1)));
}

export const newDays = (s: string, n: number): Day[] => Array.from({ length: n }, () => ({ u: uid(), s, items: [] }));

/** Ritorno a casa nell'ultimo giorno */
export function addReturn(t: Trip, last: Day, fromName: string, fromPoint: LonLat) {
	const back = leg(fromName, t.from, km(fromPoint, fromPt(t)));
	last.b = 13.5;
	last.items.push({ t: '18:00', k: 't', x: back.x, c: 0, n: `Circa ${Math.max(1, Math.round(back.h))} h${back.fly ? ': in aeroporto per le 15:30' : ''}` });
}

export function build(d: Pick<Draft, 'from' | 'fp' | 'date' | 'ppl' | 'style' | 'stops'> & { budget?: number }): Trip {
	const t: Trip = { id: uid(), name: '', from: d.from, fp: d.fp || FROM_DEFAULT[d.from] || FROM_DEFAULT.Roma, date: d.date, ppl: d.ppl, style: d.style, days: [], info: {}, bud: {}, pack: [] };
	if (d.budget) t.budget = d.budget;
	let prev = d.from,
		pp = t.fp,
		of = 0;
	d.stops.forEach((s) => {
		const ds = newDays(s.s, s.n);
		arrive(ds, s.s, prev, pp, of);
		t.days.push(...ds);
		prev = dest(s.s).n;
		pp = pt(s.s) || pp;
		of = offOf(s.s, pt(s.s));
	});
	addReturn(t, t.days[t.days.length - 1], prev, pp);
	fill(t, t.days);
	t.name = d.stops.map((s) => dest(s.s).n).slice(0, 3).join(', ').slice(0, 70) + (d.stops.length > 3 ? ' e altre ' + (d.stops.length - 3) : '');
	t.bud = { att: { p: 0, s: 0 }, cibo: { p: 0, s: 0 } };
	const e = estimate(t);
	for (const k in e) t.bud[k] = { p: e[k as keyof typeof e], s: 0 };
	t.pack = packing(d.stops.map((s) => s.s), t.days.length);
	return t;
}

/** Stima del modello originale: volo a distanza, soggiorno dal costo giornaliero della meta */
export function estimate(t: Trip) {
	const p = t.ppl,
		m = MULT[t.style] ?? 1,
		L = legs(fromPt(t), stopsOf(t).map((s) => s.s));
	const fl = L.slice(1).reduce((s, q, i) => {
		const k = km(L[i], q);
		return s + (k > 600 ? 40 + 0.045 * k : 10 + 0.1 * k);
	}, 0) * (t.style === 2 ? 2 : 1) * p;
	const g = t.days.reduce((s, d) => s + inf(t, d.s).c, 0) * m * p,
		r = (n: number) => Math.round(n / 10) * 10;
	return { volo: r(fl), letto: r(g * 0.45), cibo: r(g * 0.3), mezzi: r(g * 0.1), extra: r(g * 0.15) };
}

export function packing(ids: string[], n: number) {
	const ds = ids.map(dest),
		has = (s: string) => ds.some((d) => d.s === s),
		P = [...new Set(ds.filter((d) => d.plug && !/C/.test(d.plug)).map((d) => d.plug))];
	return [
		ds.every((d) => d.eu || EU_SCHENGEN.includes(d.cc || '')) ? 'Carta d’identità o passaporto' : 'Passaporto, con scadenza e visti verificati',
		'Assicurazione di viaggio', 'Carte di pagamento e un po’ di contanti', 'Biglietti e prenotazioni, anche offline', 'Farmaci personali e ricette', 'Caricabatterie e power bank',
		...P.map((p) => 'Adattatore per prese di tipo ' + p), 'Cambi per ' + g$(Math.min(n, 7)), 'Scarpe comode', 'Beauty case',
		...(has('sea') ? ['Costume e telo leggero', 'Crema solare'] : []),
		...(has('mount') ? ['Giacca a vento e strati caldi', 'Scarponcini da trekking'] : []),
		...(has('desert') ? ['Cappello e occhiali da sole', 'Foulard leggero'] : []),
		...(has('temple') || has('dome') ? ['Abiti che coprono spalle e ginocchia'] : []),
		...(has('temple') ? ['Repellente per insetti'] : [])
	].map((x) => ({ x, ok: false }));
}

/** Viaggio automatico: bastano date e persone. `allowed` filtra le mete (es. quelle nel budget). */
let lastAuto: string[] = [];
export function autoStops(date: string, n: number, fp: LonLat, allowed?: (id: string) => boolean, rnd = Math.random): Stop[] {
	const m = day(date).getMonth() + 1,
		far = (d: { lon: number | null; lat: number | null }) => km(fp, [d.lon!, d.lat!]),
		lim = n <= 4 ? 3300 : n <= 7 ? 6500 : n <= 10 ? 10500 : 2e4,
		k = n <= 6 ? 1 : n <= 11 ? 2 : n <= 18 ? 3 : 4;
	const pool = allowed ? D.filter((d) => allowed(d.id)) : D;
	if (!pool.length) return [];
	let C = pool.filter((d) => far(d) > 250 && far(d) < lim && d.m!.includes(m) && (n < 8 || far(d) > 1500));
	if (C.length < 2) C = pool.filter((d) => far(d) > 250 && far(d) < lim);
	if (!C.length) C = [...pool];
	const F = C.filter((d) => !lastAuto.includes(d.id));
	if (F.length) C = F;
	const S = [C[Math.floor(rnd() * C.length)]];
	while (S.length < k) {
		const l = S[S.length - 1],
			x = pool
				.filter((d) => !S.includes(d) && far(d) < lim)
				.map((d) => [km([l.lon!, l.lat!], [d.lon!, d.lat!]) * (d.m!.includes(m) ? 1 : 2.2), d] as const)
				.sort((a, b) => a[0] - b[0])[0];
		if (!x) break;
		S.push(x[1]);
	}
	S.sort((a, b) => far(a) - far(b));
	lastAuto = [...S.map((s) => s.id), ...lastAuto].slice(0, 10);
	const w = S.length,
		q = Math.floor(n / w),
		r = n - q * w;
	return S.map((d, i) => ({ s: d.id, n: q + (i < r ? 1 : 0) }));
}

/** I viaggi salvati con versioni precedenti vengono completati con i campi nuovi */
export function fix(t: Trip): Trip {
	t.info = t.info || {};
	t.style = t.style ?? 1;
	t.bud = t.bud || {};
	t.bud.cibo = t.bud.cibo || { p: 0, s: 0 };
	t.bud.att = t.bud.att || { p: 0, s: 0 };
	t.pack = t.pack || [];
	t.days.forEach((d) => {
		d.u = d.u || uid();
		d.items = d.items || [];
		d.items.forEach((i: Item) => {
			if (!i.k) i.k = /^(Volo|Trasferimento) /.test(i.x) ? 't' : 'v';
		});
	});
	return t;
}
