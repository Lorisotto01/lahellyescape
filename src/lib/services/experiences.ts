// Accesso a lahelly.experiences: lettura pubblica via REST (funziona anche nel rendering lato server)
// e scrittura della redazione col client Supabase del browser (permessi applicati dal database).
import { PUBLIC_SUPABASE_ANON_KEY, PUBLIC_SUPABASE_SCHEMA, PUBLIC_SUPABASE_URL } from '$app/env/public';
import type { Experience, ExperienceDraft, Kind } from '#lib/domain/experiences.ts';
import type { Db } from './supabase.ts';

export const BUCKET = 'lahelly-photos';
const base = () => (PUBLIC_SUPABASE_URL ?? '').replace(/\/$/, '');

export const photoUrl = (path: string) => `${base()}/storage/v1/object/public/${BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;

const LIST_FIELDS = 'id,kind,slug,title,city,country,dest_id,visited_on,rating,price_level,summary,photos,status,published_at,updated_at';
const FULL_FIELDS = 'id,kind,slug,title,city,country,dest_id,visited_on,rating,price_level,summary,photos,status,published_at,updated_at,lat,lon,body,stops';

/** Voci pubblicate, dalla più recente. Lista vuota se Supabase non è configurato o non risponde. */
export async function publishedList(fetchFn: typeof fetch, opts: { kind?: Kind; dest?: string; limit?: number } = {}): Promise<Experience[]> {
	if (!base() || !PUBLIC_SUPABASE_ANON_KEY) return [];
	const q = new URLSearchParams({ select: LIST_FIELDS, status: 'eq.pubblicato', order: 'published_at.desc', limit: String(opts.limit ?? 60) });
	if (opts.kind) q.set('kind', 'eq.' + opts.kind);
	if (opts.dest) q.set('dest_id', 'eq.' + opts.dest);
	return rest<Experience[]>(fetchFn, q).then((r) => r ?? []);
}

/** Una voce pubblicata per slug; null se non esiste */
export async function publishedBySlug(fetchFn: typeof fetch, slug: string): Promise<Experience | null> {
	if (!base() || !PUBLIC_SUPABASE_ANON_KEY) return null;
	const q = new URLSearchParams({ select: FULL_FIELDS, status: 'eq.pubblicato', slug: 'eq.' + slug, limit: '1' });
	return rest<Experience[]>(fetchFn, q).then((r) => r?.[0] ?? null);
}

async function rest<T>(fetchFn: typeof fetch, q: URLSearchParams): Promise<T | null> {
	try {
		const r = await fetchFn(`${base()}/rest/v1/experiences?${q}`, {
			headers: { apikey: PUBLIC_SUPABASE_ANON_KEY!, authorization: 'Bearer ' + PUBLIC_SUPABASE_ANON_KEY, 'accept-profile': PUBLIC_SUPABASE_SCHEMA || 'lahelly' },
			signal: AbortSignal.timeout(4000) // se Supabase è lento la pagina esce comunque, senza le voci
		});
		return r.ok ? ((await r.json()) as T) : null;
	} catch {
		return null;
	}
}

// ---- Redazione ----

export async function editorList(db: Db): Promise<Experience[]> {
	const { data, error } = await db.from('experiences').select(LIST_FIELDS).order('updated_at', { ascending: false }).limit(500);
	if (error) throw error;
	return (data ?? []) as Experience[];
}

export async function editorGet(db: Db, id: string): Promise<Experience | null> {
	const { data, error } = await db.from('experiences').select(FULL_FIELDS).eq('id', id).maybeSingle();
	if (error) throw error;
	return data as unknown as Experience | null;
}

export async function saveExperience(db: Db, draft: ExperienceDraft, id?: string): Promise<Experience> {
	const q = id ? db.from('experiences').update(draft).eq('id', id) : db.from('experiences').insert(draft);
	const { data, error } = await q.select(FULL_FIELDS).single();
	if (error) throw error;
	return data as unknown as Experience;
}

export async function deleteExperience(db: Db, e: Pick<Experience, 'id' | 'photos'>) {
	const { error } = await db.from('experiences').delete().eq('id', e.id);
	if (error) throw error;
	await removePhotos(db, e.photos).catch((err) => console.warn('Foto non eliminate dal bucket', err)); // restano file orfani, non dati persi
}

/** Toglie i file dal bucket; lancia un errore se lo Storage non li ha cancellati tutti */
export async function removePhotos(db: Db, paths: string[]) {
	if (!paths.length) return;
	const { data, error } = await db.storage.from(BUCKET).remove(paths);
	if (error) throw error;
	if ((data?.length ?? 0) < paths.length) throw new Error(`Eliminate ${data?.length ?? 0} foto su ${paths.length}`);
}

/** Ridimensiona nel browser (lato lungo 1600 px, WebP) e carica; restituisce il percorso nel bucket */
export async function uploadPhoto(db: Db, file: File): Promise<string> {
	if (/heic|heif/i.test(file.type) || /\.(heic|heif)$/i.test(file.name)) throw new Error('heic');
	if (!/^image\/(jpeg|png|webp)$/i.test(file.type) && !/\.(jpe?g|png|webp)$/i.test(file.name)) throw new Error('not_image');
	const blob = await shrink(file, 1600, 0.82);
	const path = `${new Date().getFullYear()}/${crypto.randomUUID()}.webp`;
	const { error } = await db.storage.from(BUCKET).upload(path, blob, { contentType: 'image/webp', cacheControl: '31536000', upsert: false });
	if (error) throw error;
	return path;
}

async function shrink(file: File, max: number, quality: number): Promise<Blob> {
	const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
	const k = Math.min(1, max / Math.max(img.width, img.height));
	const w = Math.round(img.width * k),
		h = Math.round(img.height * k);
	const canvas = document.createElement('canvas');
	canvas.width = w;
	canvas.height = h;
	canvas.getContext('2d')!.drawImage(img, 0, 0, w, h);
	img.close();
	const out = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality));
	if (!out) throw new Error('encode');
	return out;
}
