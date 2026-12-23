// Foto reali delle città da Wikipedia + Wikimedia Commons (licenze libere), con attribuzione.
// Solo immagini libere: PageImages restituisce le immagini "free" e l'attribuzione arriva da Commons.
export type Photo = { thumb: string; page: string; author: string; license: string };

const KEY = 'lahelly-foto-v1';
const TTL = 1000 * 60 * 60 * 24 * 14; // 14 giorni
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
		if (keys.length > 300) for (const k of keys.slice(0, keys.length - 300)) delete c[k];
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

async function lookup(title: string, lang: string): Promise<Photo | null> {
	const q = new URLSearchParams({ action: 'query', format: 'json', origin: '*', prop: 'pageimages', piprop: 'name', redirects: '1', titles: title });
	const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?${q}`);
	if (!r.ok) return null;
	const j = await r.json();
	const page = Object.values(j?.query?.pages ?? {})[0] as { pageimage?: string; title?: string } | undefined;
	if (!page?.pageimage) return null;
	const c = new URLSearchParams({ action: 'query', format: 'json', origin: '*', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '720', titles: 'File:' + page.pageimage });
	const r2 = await fetch(`https://commons.wikimedia.org/w/api.php?${c}`);
	if (!r2.ok) return null;
	const j2 = await r2.json();
	const info = (Object.values(j2?.query?.pages ?? {})[0] as { imageinfo?: { thumburl?: string; descriptionurl?: string; extmetadata?: Record<string, { value: string }> }[] } | undefined)?.imageinfo?.[0];
	if (!info?.thumburl || !/^https:\/\/upload\.wikimedia\.org\//.test(info.thumburl)) return null;
	const m = info.extmetadata ?? {};
	return {
		thumb: info.thumburl,
		page: info.descriptionurl ?? `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(page.pageimage)}`,
		author: strip(m.Artist?.value ?? '') || 'Autore su Wikimedia Commons',
		license: strip(m.LicenseShortName?.value ?? '') || 'licenza libera'
	};
}

/** Foto di una città: prova Wikipedia in italiano, poi in inglese */
export function cityPhoto(name: string, alt?: string): Promise<Photo | null> {
	const key = name + '|' + (alt ?? '');
	const c = readCache()[key];
	if (c && Date.now() - c.at < TTL) return Promise.resolve(c.p);
	let p = inflight.get(key);
	if (!p) {
		p = (async () => {
			try {
				return (await lookup(name, 'it')) ?? (alt ? await lookup(alt, 'en') : null) ?? (await lookup(name, 'en'));
			} catch {
				return null;
			}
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
