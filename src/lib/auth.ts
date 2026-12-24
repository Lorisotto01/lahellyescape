// Accesso e registrazione (Supabase Auth): messaggi in italiano e piccoli aiuti condivisi tra le pagine
import { PUBLIC_SITE_URL } from '$app/env/public';

const ERR: Record<string, string> = {
	invalid_credentials: 'Email o password non corretti.',
	email_not_confirmed: 'Conferma prima l’indirizzo email: ti abbiamo scritto un link.',
	user_already_exists: 'Esiste già un account con questa email: accedi.',
	email_exists: 'Esiste già un account con questa email: accedi.',
	weak_password: 'Password troppo debole: almeno 8 caratteri, meglio con numeri e simboli.',
	same_password: 'La nuova password deve essere diversa da quella attuale.',
	over_email_send_rate_limit: 'Troppe email in poco tempo: riprova tra qualche minuto.',
	over_request_rate_limit: 'Troppi tentativi: riprova tra qualche minuto.',
	email_address_invalid: 'Questo indirizzo email non è valido.',
	session_not_found: 'La sessione è scaduta: accedi di nuovo.',
	reauthentication_needed: 'Per sicurezza accedi di nuovo prima di cambiare la password.'
};

export const authError = (e: { code?: string } | null | undefined, fallback: string) => (e ? (ERR[e.code ?? ''] ?? fallback) : '');

// Indirizzi a cui Supabase rimanda dopo i link nelle email e l'accesso con Google.
// Il progetto Supabase è condiviso: sono solo questi due, autorizzati uno per uno in Authentication → URL Configuration.
const site = PUBLIC_SITE_URL.replace(/\/$/, '');
export const AFTER_LOGIN = site + '/viaggi';
export const AFTER_RESET = site + '/nuova-password';

// Pagina da cui si era partiti: si ricorda qui (un'ora al massimo) e /viaggi la riapre dopo il ritorno da email o Google
const NEXT = 'lahelly-next';
export const returnTo = {
	set(path: string) {
		try {
			if (path !== '/viaggi') localStorage.setItem(NEXT, JSON.stringify({ path, at: Date.now() }));
		} catch {
			/* storage non disponibile */
		}
	},
	take(): string | null {
		try {
			const v = JSON.parse(localStorage.getItem(NEXT) || 'null') as { path: string; at: number } | null;
			localStorage.removeItem(NEXT);
			return v && Date.now() - v.at < 3600e3 ? v.path : null;
		} catch {
			return null;
		}
	}
};

/** Robustezza indicativa della password, da 0 a 4 */
export function strength(p: string) {
	if (!p) return 0;
	let s = 0;
	if (p.length >= 8) s++;
	if (p.length >= 12) s++;
	if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
	if (/\d/.test(p) && /[^\w\s]/.test(p)) s++;
	return p.length < 8 ? Math.min(s, 1) : s;
}
export const STRENGTH = ['', 'Debole', 'Discreta', 'Buona', 'Ottima'];

// Email appena registrata, per la pagina «controlla la posta»: resta nella scheda, mai nell'indirizzo
const KEY = 'lahelly-pending-email';
export const pendingEmail = {
	set: (v: string) => sessionStorage.setItem(KEY, v),
	get: () => sessionStorage.getItem(KEY) ?? ''
};
