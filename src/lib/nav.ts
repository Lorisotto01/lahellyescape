// Indirizzi delle pagine dell'app, in un solo posto
import type { Tab } from '#lib/stores/app.svelte.ts';

export const tripHref = (id: string, tab: Tab = 'giorni') => `/viaggio/${encodeURIComponent(id)}/${tab}`;
export const cityHref = (id: string) => `/destinazioni/${encodeURIComponent(id)}`;

/** Destinazione dopo il login: solo percorsi interni, mai URL esterni */
export function safeNext(v: string | null | undefined, fallback = '/viaggi') {
	if (!v || !v.startsWith('/') || /[\x00-\x1f\\]/.test(v)) return fallback;
	try {
		const u = new URL(v, 'https://x.invalid');
		return u.origin === 'https://x.invalid' ? u.pathname + u.search + u.hash : fallback;
	} catch {
		return fallback;
	}
}
export const loginHref = (next: string) => '/accedi?next=' + encodeURIComponent(next);
