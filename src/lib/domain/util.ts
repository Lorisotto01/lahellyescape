// Utilità pure portate da legacy/app.js

export const eur = (n: number) => Math.round(n || 0).toLocaleString('it-IT', { useGrouping: true }) + ' €';
export const uid = () => 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const pad = (n: number) => String(n).padStart(2, '0');
export const hh = (h: number) => pad(Math.floor(h) % 24) + ':' + (h % 1 >= 0.5 ? '30' : '00');
export const iso = (d: Date) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const day = (s: string, n = 0) => {
	const [y, m, d] = (/^\d{4}-\d\d-\d\d$/.test(s) ? s : iso(new Date())).split('-').map(Number);
	return new Date(y, m - 1, d + n);
};
export const diff = (a: string, b: string) => Math.round((+day(b) - +day(a)) / 864e5);
export const num = (v: unknown, min = 0, max = 1e7) => Math.min(max, Math.max(min, Number(v) || 0));
export const g$ = (n: number, s = 'giorno', p = 'giorni') => n + ' ' + (n === 1 ? s : p);
export const norm = (s: string) =>
	String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’`]/g, "'").toLowerCase();
export const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('it-IT', o);
export const u8 = encodeURIComponent;
export const plus = (n: number) => {
	const d = new Date();
	d.setDate(d.getDate() + n);
	return iso(d);
};
export const hr = (t: string | undefined) => {
	const [h, m] = String(t || '').split(':').map(Number);
	return isNaN(h) ? 99 : h + (m || 0) / 60;
};
export const str = (v: unknown, n: number) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

let PAESI: Intl.DisplayNames | undefined;
try {
	PAESI = new Intl.DisplayNames(['it'], { type: 'region' });
} catch {
	/* Intl.DisplayNames non disponibile */
}
export const paese = (cc: string | undefined) => {
	try {
		return (cc && PAESI?.of(cc)) || cc || '';
	} catch {
		return cc || '';
	}
};

export const maps = (x: string, z?: string) =>
	'https://www.google.com/maps/search/?api=1&query=' + u8([x, z].filter(Boolean).join(', '));
