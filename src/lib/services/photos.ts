// Foto reali delle città da Wikidata (proprietà P18 «immagine») + Wikimedia Commons, con autore e licenza.
// Controllo sulle coordinate (P625) per evitare omonimi (es. «Porto» inteso come scalo marittimo).
export type Photo = { thumb: string; page: string; author: string; license: string };
export type PhotoQuery = { name: string; alt?: string; country?: string; lat?: number | null; lon?: number | null; title?: string; /** file Commons scelto a mano, provato per primo */ file?: string };

const KEY = 'lahelly-foto-v4';
const TTL = 1000 * 60 * 60 * 24 * 14; // 14 giorni
const MAX_KM = 40;
type Cache = Record<string, { at: number; p: Photo | null }>;

let cache: Cache | null = null;
const inflight = new Map<string, Promise<Photo | null>>();

function readCache(): Cache {
	if (cache) return cache;
	try {
		cache = JSON.parse(localStorage.getItem(KEY) || '{}');
	} catch {
		cache = {};
	}
	return cache!;
}
function writeCache() {
	try {
		const c = readCache();
		const keys = Object.keys(c);
		if (keys.length > 400) for (const k of keys.slice(0, keys.length - 400)) delete c[k];
		localStorage.setItem(KEY, JSON.stringify(c));
	} catch {
		/* quota piena: pazienza */
	}
}

const strip = (html: string) => {
	const s = String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
	const t = document.createElement('textarea');
	t.innerHTML = s;
	return t.value.slice(0, 120);
};
const api = async (url: string, params: Record<string, string>) => {
	const r = await fetch(`${url}?${new URLSearchParams({ format: 'json', origin: '*', ...params })}`);
	return r.ok ? r.json() : null;
};
const rad = (d: number) => (d * Math.PI) / 180;
const km = (a: [number, number], b: [number, number]) => {
	const h = Math.sin(rad(b[0] - a[0]) / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(rad(b[1] - a[1]) / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
};
/** Nomi di file che non sono foto della città */
const NOT_PHOTO = /flag|bandiera|bandeira|bandera|drapeau|coat[_ ]of[_ ]arms|stemma|escudo|wappen|blason|map|mappa|karte|locator|logo|seal|emblem|\.svg$/i;

/** Immagine Commons → miniatura con attribuzione */
async function commons(file: string): Promise<Photo | null> {
	const j = await api('https://commons.wikimedia.org/w/api.php', { action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '720', titles: 'File:' + file });
	const info = (Object.values(j?.query?.pages ?? {})[0] as { imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] } | undefined)?.imageinfo?.[0];
	if (!info?.thumburl || !/^https:\/\/(upload|thumb)\.wikimedia\.org\//.test(info.thumburl)) return null;
	const m = info.extmetadata ?? {};
	return {
		thumb: info.thumburl,
		page: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}`,
		author: strip(m.Artist?.value ?? '') || 'Autore su Wikimedia Commons',
		license: strip(m.LicenseShortName?.value ?? '') || 'licenza libera'
	};
}

/** Da un titolo Wikipedia: entità Wikidata, controllo coordinate, P18 (o immagine della pagina come ripiego) */
async function fromTitle(title: string, lang: string, q: PhotoQuery): Promise<Photo | null> {
	const j = await api(`https://${lang}.wikipedia.org/w/api.php`, { action: 'query', prop: 'pageprops|pageimages', ppprop: 'wikibase_item|disambiguation', piprop: 'name', redirects: '1', titles: title });
	const page = Object.values(j?.query?.pages ?? {})[0] as { missing?: string; pageimage?: string; pageprops?: { wikibase_item?: string; disambiguation?: string } } | undefined;
	if (!page || 'missing' in page || page.pageprops?.disambiguation !== undefined) return null;
	const qid = page.pageprops?.wikibase_item;
	if (qid && /^Q\d+$/.test(qid)) {
		const e = await api('https://www.wikidata.org/w/api.php', { action: 'wbgetentities', ids: qid, props: 'claims' });
		const claims = e?.entities?.[qid]?.claims ?? {};
		const coord = claims.P625?.[0]?.mainsnak?.datavalue?.value as { latitude: number; longitude: number } | undefined;
		if (coord && q.lat != null && q.lon != null && km([coord.latitude, coord.longitude], [q.lat, q.lon]) > MAX_KM) return null; // omonimo lontano
		const files: string[] = (claims.P18 ?? []).map((c: { mainsnak?: { datavalue?: { value?: string } } }) => c.mainsnak?.datavalue?.value).filter(Boolean);
		for (const f of files) {
			if (NOT_PHOTO.test(f)) continue;
			const p = await commons(f);
			if (p) return p;
		}
	}
	if (page.pageimage && !NOT_PHOTO.test(page.pageimage)) return commons(page.pageimage);
	return null;
}

/** Foto di una città: titolo indicato o nome, poi «Nome (Paese)», poi il nome inglese */
export function cityPhoto(q: PhotoQuery): Promise<Photo | null> {
	const key = [q.file ?? '', q.title ?? q.name, q.country ?? '', q.lat?.toFixed(1) ?? '', q.lon?.toFixed(1) ?? ''].join('|');
	const c = readCache()[key];
	if (c && Date.now() - c.at < TTL) return Promise.resolve(c.p);
	let p = inflight.get(key);
	if (!p) {
		p = (async () => {
			if (q.file) {
				try {
					const r = await commons(q.file);
					if (r) return r;
				} catch {
					/* file non raggiungibile: si passa alla ricerca */
				}
			}
			const tries: [string, string][] = [[q.title ?? q.name, 'it']];
			if (q.country) tries.push([`${q.name} (${q.country})`, 'it']);
			if (q.alt) tries.push([q.alt, 'en']);
			tries.push([q.name, 'en']);
			for (const [title, lang] of tries) {
				try {
					const r = await fromTitle(title, lang, q);
					if (r) return r;
				} catch {
					/* rete o API non disponibile: prova il prossimo */
				}
			}
			return null;
		})().then((res) => {
			readCache()[key] = { at: Date.now(), p: res };
			writeCache();
			inflight.delete(key);
			return res;
		});
		inflight.set(key, p);
	}
	return p;
}
