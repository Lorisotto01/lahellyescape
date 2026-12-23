<script lang="ts">
	// Budget (porting di rBud) con il budget indicato dall'utente e il vincolo di +50 €
	import { CATS, MULT } from '#lib/data/destinations.ts';
	import { TOLERANCE } from '#lib/domain/budget.ts';
	import type { Trip } from '#lib/domain/types.ts';
	import { eur } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const t = $derived(app.trip);
	const somma = (t: Trip, f: (k: string) => boolean) => t.days.reduce((s, d) => s + d.items.reduce((a, i) => a + (f(i.k) ? +i.c || 0 : 0), 0), 0) * t.ppl;
	const plan = (t: Trip, k: string): number | null =>
		k === 'att' ? somma(t, (x) => x !== 'r' && x !== 't') : k === 'cibo' && t.days.some((d) => d.items.some((i) => i.k === 'r')) ? somma(t, (x) => x === 'r') + 10 * (MULT[t.style] ?? 1) * t.days.length * t.ppl : null;

	const rows = $derived(
		CATS.map(([k, n]) => {
			const live = plan(t, k);
			const p = live ?? t.bud[k]?.p ?? 0,
				s = t.bud[k]?.s ?? 0;
			return { k, n, live, p, s, w: Math.min(100, p ? (s / p) * 100 : s ? 100 : 0), over: s > p };
		})
	);
	const P = $derived(rows.reduce((a, r) => a + r.p, 0));
	const S = $derived(rows.reduce((a, r) => a + r.s, 0));
	const diffB = $derived(t.budget ? P - t.budget : 0);
</script>

<div class="pane" id="p-budget">
	<p class="big">{eur(P)}</p>
	<p>
		{eur(P / t.ppl)} a persona. {S ? (S > P ? 'Hai sforato di ' + eur(S - P) : 'Speso ' + eur(S) + ', restano ' + eur(P - S)) + '.' : 'Ancora nessuna spesa segnata.'}
	</p>
	<div class="target">
		<label
			>Il tuo budget, voli inclusi<input type="number" min="0" step="50" value={t.budget || ''} placeholder="es. 1500" onchange={(e) => app.setBudget(+e.currentTarget.value)} /></label
		>
		{#if t.budget}
			<p class={{ bad: diffB > TOLERANCE, ok: diffB <= TOLERANCE }}>
				{diffB > TOLERANCE ? `Sfori di ${eur(diffB)}: oltre il margine di ${TOLERANCE} €.` : diffB > 0 ? `Sfori di ${eur(diffB)}, dentro al margine di ${TOLERANCE} €.` : `Dentro al budget, avanzano ${eur(-diffB)}.`}
			</p>
			{#if diffB > TOLERANCE}<button type="button" class="go" onclick={() => app.fitToBudget()}>Riporta nel budget</button>{/if}
		{/if}
	</div>
	<div class="b sm soft" style="border:0;margin-top:10px"><span>Voce, in euro</span><span>Previsto</span><span>Speso</span></div>
	{#each rows as r (r.k)}
		<div class="b">
			<b>{r.n}</b>
			{#if r.live != null}<span>{eur(r.live)}</span>{:else}<input type="number" min="0" value={t.bud[r.k]?.p ?? 0} aria-label={r.n + ', previsto'} oninput={(e) => app.setSpent(r.k, 'p', +e.currentTarget.value)} />{/if}
			<input type="number" min="0" value={r.s || ''} placeholder="0" aria-label={r.n + ', speso'} oninput={(e) => app.setSpent(r.k, 's', +e.currentTarget.value)} />
			<div class="bar"><i class={{ 'over': r.over }} style:width={r.w + '%'}></i></div>
		</div>
	{/each}
	<button type="button" style="margin-top:12px" onclick={() => app.recalc()}>Ricalcola le stime</button>
	<p class="sm soft" style="margin-top:8px">
		Sono stime a fasce, non tariffe: cibo e attività seguono il programma, voli e alloggio vengono da distanza, giorni, stile e costo della vita del Paese (World Bank). Il prezzo vero lo vedi
		sui siti di voli e hotel.
	</p>
</div>

<style>
	#p-budget{max-width:760px}
	.big{font:clamp(48px,7vw,80px)/1.1 var(--serif);margin:0 0 2px}
	.b{padding:12px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) 104px 104px;gap:6px 10px;align-items:center}
	.b input{width:100%}.bar{grid-column:1/-1;height:4px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;background:var(--hot)}.bar i.over{background:var(--sun)}
	.target{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end;margin:18px 0 6px;padding:14px;background:var(--card);border-top:1px solid var(--gold)}.target label{flex:0 1 220px}
	.target p{flex:1 1 220px;font-weight:500}.target .bad{color:var(--hot)}.target .ok{color:var(--soft)}
</style>
