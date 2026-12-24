// Testo dell'itinerario: copia negli appunti ed export (porting di text() di legacy/app.js)
import { CATS, MULT } from '#lib/data/destinations.ts';
import { dest, inf } from '#lib/domain/dest.ts';
import type { Trip } from '#lib/domain/types.ts';
import { day, eur, fmt, g$ } from '#lib/domain/util.ts';

export const dayTitle = (t: Trip, i: number) => fmt(day(t.date, i), { weekday: 'long', day: 'numeric', month: 'long' });
export const dayTheme = (t: Trip, i: number) => {
	const d = t.days[i];
	return d.fly ? 'In viaggio verso ' + inf(t, d.s).n : d.tema || dest(d.s).n;
};

/** Ripartizione come nella scheda Budget: `inBudget` = voli e alloggio, le altre voci sono stimate a parte */
export function budgetRows(t: Trip) {
	const somma = (f: (k: string) => boolean) => t.days.reduce((s, d) => s + d.items.reduce((a, i) => a + (f(i.k) ? +i.c || 0 : 0), 0), 0) * t.ppl;
	return CATS.map(([k, n]) => {
		const live =
			k === 'att' ? somma((x) => x !== 'r' && x !== 't') : k === 'cibo' && t.days.some((d) => d.items.some((i) => i.k === 'r')) ? somma((x) => x === 'r') + 10 * (MULT[t.style] ?? 1) * t.days.length * t.ppl : null;
		return { k, n, p: live ?? t.bud[k]?.p ?? 0, inBudget: k === 'volo' || k === 'letto' };
	});
}
/** Totale che conta per il budget: voli + alloggio */
export const budgetTotal = (t: Trip) => budgetRows(t).filter((r) => r.inBudget).reduce((s, r) => s + r.p, 0);
/** Spese stimate a parte: cibo, trasporti sul posto, attività, extra */
export const externalTotal = (t: Trip) => budgetRows(t).filter((r) => !r.inBudget).reduce((s, r) => s + r.p, 0);

export function itineraryText(t: Trip): string {
	return (
		t.name +
		'\n' +
		t.days
			.map(
				(d, i) =>
					'\nGiorno ' + (i + 1) + ', ' + dayTitle(t, i) + ' – ' + dayTheme(t, i) + '\n' +
					d.items.map((a) => '  ' + (a.t || '--:--') + '  ' + a.x + (a.z ? ', ' + a.z : '') + (a.c ? ' (' + eur(a.c) + ' a testa)' : '') + (a.n ? '\n         ' + a.n : '')).join('\n')
			)
			.join('\n') +
		'\n\nVoli e alloggio: ' + eur(budgetTotal(t)) + ' per ' + g$(t.ppl, 'persona', 'persone') +
		(t.budget ? ' (budget indicato: ' + eur(t.budget) + ')' : '') +
		'\nA parte, stima di cibo, trasporti sul posto e attività: ' + eur(externalTotal(t))
	);
}

