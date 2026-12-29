// «Provati da noi»: road trip, ristoranti e posti visitati dalla redazione (account @lahellyescape.it)
import type { User } from '@supabase/supabase-js';

export const EDITOR_DOMAIN = '@lahellyescape.it';

export const KINDS = [
	['roadtrip', 'Road trip', 'Road trip'],
	['ristorante', 'Ristorante', 'Ristoranti'],
	['posto', 'Posto visitato', 'Posti visitati']
] as const;
export type Kind = (typeof KINDS)[number][0];
export const KIND_LABEL: Record<Kind, string> = Object.fromEntries(KINDS.map(([k, l]) => [k, l])) as Record<Kind, string>;
export const isKind = (v: unknown): v is Kind => KINDS.some(([k]) => k === v);

export type Stop = { name: string; note: string; lat?: number | null; lon?: number | null };

export type Experience = {
	id: string;
	kind: Kind;
	slug: string;
	title: string;
	city: string;
	country: string;
	dest_id: string | null;
	lat: number | null;
	lon: number | null;
	visited_on: string | null;
	rating: number | null;
	price_level: number | null;
	summary: string;
	body: string;
	photos: string[];
	stops: Stop[];
	status: 'bozza' | 'pubblicato';
	published_at: string | null;
	updated_at: string;
};

/** Campi che il client può scrivere (autore e date le gestisce il database) */
export type ExperienceDraft = Omit<Experience, 'id' | 'published_at' | 'updated_at'>;

export const emptyDraft = (kind: Kind = 'ristorante'): ExperienceDraft => ({
	kind,
	slug: '',
	title: '',
	city: '',
	country: '',
	dest_id: null,
	lat: null,
	lon: null,
	visited_on: null,
	rating: null,
	price_level: null,
	summary: '',
	body: '',
	photos: [],
	stops: [],
	status: 'bozza'
});

/** Redattore: email confermata sul dominio del sito. Serve solo alla UI: i permessi veri li applica il database (RLS). */
export const isEditor = (u: User | null | undefined) => !!u?.email && !!u.email_confirmed_at && u.email.toLowerCase().endsWith(EDITOR_DOMAIN);

/** Titolo → slug per l'indirizzo della pagina, con un suffisso casuale per evitare doppioni */
export function slugify(title: string, suffix = Math.random().toString(36).slice(2, 6)): string {
	const base = title
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 80)
		.replace(/-+$/g, '');
	return [base || 'voce', suffix].join('-');
}

export const PRICE = ['', '€', '€€', '€€€', '€€€€'];

/** Controllo prima del salvataggio: messaggio d'errore o stringa vuota */
export function problem(d: ExperienceDraft): string {
	if (!d.title.trim()) return 'Dai un titolo alla voce.';
	if (d.kind !== 'roadtrip' && !d.city.trim()) return 'Indica la città.';
	if (d.status === 'pubblicato' && !d.summary.trim()) return 'Per pubblicare serve un riassunto di una riga.';
	if (d.kind === 'roadtrip' && d.status === 'pubblicato' && d.stops.filter((s) => s.name.trim()).length < 2) return 'Un road trip pubblicato ha almeno due tappe.';
	return '';
}
