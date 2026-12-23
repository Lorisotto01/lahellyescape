// Luoghi reali da OpenStreetMap (API Overpass, gratuita) con cache: memoria + lahelly.place_cache.
// Rispetta il fair use di Overpass: una richiesta per città ogni 30 giorni, User-Agent identificativo, server di riserva.
import { createClient } from '@supabase/supabase-js';
import { OVERPASS_URLS, SUPABASE_SERVICE_ROLE_KEY } from '$app/env/private';
import { PUBLIC_SUPABASE_SCHEMA, PUBLIC_SUPABASE_URL } from '$app/env/public';
import type { Place, PlaceKind } from '#lib/domain/places.ts';

const TTL = 1000 * 60 * 60 * 24 * 30;
const UA = 'LaHellyEscape/0.1 (generatore di itinerari; dati OpenStreetMap)';
const memory = new Map<string, { at: number; data: Place[] }>();
const inflight = new Map<string, Promise<Place[]>>();

const db = () =>
	PUBLIC_SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
		? createClient(PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { db: { schema: PUBLIC_SUPABASE_SCHEMA }, auth: { persistSession: false } })
		: null;

/** Chiave di cache: coordinate arrotondate a ~1 km */
export const placesKey = (lat: number, lon: number) => `osm:v4:${lat.toFixed(2)}:${lon.toFixed(2)}`;

function query(lat: number, lon: number) {
	const a = (r: number) => `(around:${r},${lat},${lon})`;
	const S = a(5000),
		F = a(2000),
		N = a(2500);
	// tre blocchi con limiti separati; niente catene (tag brand)
	return `[out:json][timeout:50];
(
 nwr${S}["tourism"~"^(museum|gallery|viewpoint|zoo|aquarium|theme_park)$"]["name"][!"natural"];
 nwr${S}["tourism"="attraction"]["name"]["wikidata"][!"natural"];
 nwr${S}["historic"~"^(castle|palace|fort|monument|ruins|archaeological_site|city_gate|tower|church|monastery)$"]["name"]["wikidata"][!"natural"];
 nwr${S}["amenity"="place_of_worship"]["name"]["wikidata"];
 nwr${S}["leisure"~"^(park|garden)$"]["name"]["wikidata"];
 nwr${S}["amenity"="marketplace"]["name"];
)->.s;
.s out center tags 500;
(
 nwr${F}["amenity"="restaurant"]["name"]["cuisine"][!"brand"];
 nwr${F}["amenity"~"^(cafe|ice_cream)$"]["name"][!"brand"];
)->.f;
.f out center tags 220;
(
 nwr${N}["amenity"~"^(bar|pub|theatre|arts_centre)$"]["name"][!"brand"];
)->.n;
.n out center tags 80;`;
}

type OsmEl = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

const MUSEUMS = new Set(['museum', 'gallery', 'zoo', 'aquarium', 'theme_park']);
function kindOf(t: Record<string, string>): PlaceKind | null {
	if (t.amenity === 'restaurant') return 'restaurant';
	if (t.amenity === 'cafe' || t.amenity === 'ice_cream') return 'cafe';
	if (t.amenity === 'bar' || t.amenity === 'pub') return 'bar';
	if (t.amenity === 'theatre' || t.amenity === 'arts_centre') return 'show';
	if (t.amenity === 'marketplace') return 'market';
	if (t.tourism && MUSEUMS.has(t.tourism)) return t.tourism === 'gallery' ? 'museum' : t.tourism === 'museum' ? 'museum' : 'paid';
	if (t.tourism === 'viewpoint') return 'viewpoint';
	if (t.leisure === 'park' || t.leisure === 'garden') return 'park';
	if (t.amenity === 'place_of_worship' || t.historic === 'church') return 'worship';
	if (t.historic || t.tourism === 'attraction') return 'sight';
	return null;
}

const safeUrl = (u?: string) => (u && /^https?:\/\/[^\s"'<>]+$/i.test(u) ? u.slice(0, 300) : undefined);

export function normalize(els: OsmEl[]): Place[] {
	const out: Place[] = [];
	const seen = new Set<string>();
	for (const e of els) {
		const t = e.tags ?? {};
		const name = (t['name:it'] || t.name || '').trim();
		const lat = e.center?.lat ?? e.lat,
			lon = e.center?.lon ?? e.lon;
		const excluded = t.natural || t.office === 'diplomatic' || t.amenity === 'embassy' || t.diplomatic || t.government || t.military;
		const kind = excluded ? null : kindOf(t);
		if (!name || lat == null || lon == null || !kind) continue;
		const key = kind + '|' + name.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		const big = /^(castle|palace|archaeological_site|fort|monastery)$/.test(t.historic ?? '') || t.building === 'cathedral' || t.tourism === 'zoo' || t.tourism === 'aquarium';
		const rank =
			(t.wikidata ? 3 : 0) + (t.wikipedia ? 2 : 0) + (t.website || t['contact:website'] ? 0.6 : 0) + (t.opening_hours ? 0.6 : 0) + (kind === 'museum' || kind === 'sight' ? 0.4 : 0) +
			(big ? 1.2 : 0) + (t.heritage ? (t.heritage === '1' ? 2 : 1) : 0) + (/wikipedia/.test(Object.keys(t).join(' ')) && Object.keys(t).filter((k) => k.startsWith('name:')).length > 8 ? 1 : 0);
		out.push({
			id: `${e.type[0]}${e.id}`,
			name: name.slice(0, 110),
			kind,
			lat: +lat.toFixed(5),
			lon: +lon.toFixed(5),
			rank: +rank.toFixed(1),
			...(t.cuisine ? { cuisine: t.cuisine.split(';')[0].replace(/_/g, ' ').slice(0, 40) } : {}),
			...(t.opening_hours ? { oh: t.opening_hours.slice(0, 250) } : {}),
			...(safeUrl(t.website || t['contact:website']) ? { web: safeUrl(t.website || t['contact:website']) } : {}),
			...(t.wikidata && /^Q\d+$/.test(t.wikidata) ? { wd: t.wikidata } : {}),
			...(t['addr:street'] ? { area: (t['addr:suburb'] || t['addr:street']).slice(0, 50) } : {}),
			...(t.fee === 'no' ? { free: 1 as const } : t.fee === 'yes' ? { fee: 1 as const } : {})
		});
	}
	return out;
}

async function overpass(lat: number, lon: number, signal?: AbortSignal): Promise<Place[]> {
	const urls = OVERPASS_URLS.split(',').map((s) => s.trim()).filter(Boolean);
	let last: unknown = null;
	for (const url of urls) {
		try {
			const r = await fetch(url, {
				method: 'POST',
				headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({ data: query(lat, lon) }),
				signal: signal ?? AbortSignal.timeout(60000)
			});
			if (!r.ok) {
				last = new Error(`Overpass ${r.status}`);
				continue;
			}
			const j = await r.json();
			return normalize(Array.isArray(j?.elements) ? j.elements : []);
		} catch (e) {
			last = e;
		}
	}
	throw last ?? new Error('Overpass non raggiungibile');
}

/** Luoghi intorno al centro di una città, dalla cache se recente */
export async function placesNear(lat: number, lon: number): Promise<Place[]> {
	const key = placesKey(lat, lon);
	const m = memory.get(key);
	if (m && Date.now() - m.at < TTL) return m.data;
	let p = inflight.get(key);
	if (p) return p;
	p = (async () => {
		const client = db();
		if (client) {
			const { data } = await client.from('place_cache').select('data, fetched_at').eq('key', key).maybeSingle();
			if (data && Date.now() - new Date(data.fetched_at).getTime() < TTL && Array.isArray(data.data)) {
				memory.set(key, { at: new Date(data.fetched_at).getTime(), data: data.data });
				return data.data as Place[];
			}
		}
		const fresh = await overpass(+lat.toFixed(4), +lon.toFixed(4));
		memory.set(key, { at: Date.now(), data: fresh });
		if (memory.size > 200) memory.delete(memory.keys().next().value!);
		if (client && fresh.length) await client.from('place_cache').upsert({ key, data: fresh, fetched_at: new Date().toISOString() });
		return fresh;
	})().finally(() => inflight.delete(key));
	inflight.set(key, p);
	return p;
}
