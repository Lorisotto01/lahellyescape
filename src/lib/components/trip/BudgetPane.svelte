<script lang="ts">
	// Budget: nel budget solo voli e alloggio; cibo, trasporti sul posto, attività ed extra sono stimati a parte
	import { TOLERANCE } from '#lib/domain/budget.ts';
	import { eur } from '#lib/domain/util.ts';
	import { budgetRows } from '#lib/export/text.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const t = $derived(app.trip);
	const LIVE = new Set(['att', 'cibo']); // calcolati dal programma, non modificabili a mano
	const rows = $derived(
		budgetRows(t).map((r) => {
			const s = t.bud[r.k]?.s ?? 0;
			return { ...r, live: LIVE.has(r.k) && r.p !== (t.bud[r.k]?.p ?? 0), s, w: Math.min(100, r.p ? (s / r.p) * 100 : s ? 100 : 0), over: s > r.p };
		})
	);
	const inB = $derived(rows.filter((r) => r.inBudget));
	const ext = $derived(rows.filter((r) => !r.inBudget));
	const P = $derived(inB.reduce((a, r) => a + r.p, 0));
	const E = $derived(ext.reduce((a, r) => a + r.p, 0));
	const S = $derived(rows.reduce((a, r) => a + r.s, 0));
	const diffB = $derived(t.budget ? P - t.budget : 0);
</script>

{#snippet line(r: (typeof rows)[number])}
	<div class="b">
		<b>{r.n}</b>
		{#if LIVE.has(r.k)}<span>{eur(r.p)}</span>{:else}<input type="number" min="0" value={t.bud[r.k]?.p ?? 0} aria-label={r.n + ', previsto'} oninput={(e) => app.setSpent(r.k, 'p', +e.currentTarget.value)} />{/if}
		<input type="number" min="0" value={r.s || ''} placeholder="0" aria-label={r.n + ', speso'} oninput={(e) => app.setSpent(r.k, 's', +e.currentTarget.value)} />
		<div class="bar"><i class={{ over: r.over }} style:width={r.w + '%'}></i></div>
	</div>
{/snippet}

<div class="pane" id="p-budget">
	<p class="sm soft">Voli e alloggio, per {t.ppl === 1 ? 'una persona' : t.ppl + ' persone'}</p>
	<p class="big">{eur(P)}</p>
	<p>
		{eur(P / t.ppl)} a persona. A parte stimiamo circa <b>{eur(E)}</b> per cibo, trasporti sul posto e attività.
		{S ? (S > P + E ? 'Hai speso ' + eur(S) + ', oltre la stima totale.' : 'Speso finora ' + eur(S) + '.') : ''}
	</p>
	<div class="target">
		<label>Il tuo budget per voli e alloggio<input type="number" min="0" step="50" value={t.budget || ''} placeholder="es. 1500" onchange={(e) => app.setBudget(+e.currentTarget.value)} /></label>
		{#if t.budget}
			<p class={{ bad: diffB > TOLERANCE, ok: diffB <= TOLERANCE }}>
				{diffB > TOLERANCE ? `Sfori di ${eur(diffB)}: oltre il margine di ${TOLERANCE} €.` : diffB > 0 ? `Sfori di ${eur(diffB)}, dentro al margine di ${TOLERANCE} €.` : `Dentro al budget, avanzano ${eur(-diffB)}.`}
			</p>
			{#if diffB > TOLERANCE}<button type="button" class="go" onclick={() => app.fitToBudget()}>Riporta nel budget</button>{/if}
		{/if}
	</div>

	<p class="sec">Nel budget</p>
	<div class="b sm soft head"><span>Voce, in euro</span><span>Previsto</span><span>Speso</span></div>
	{#each inB as r (r.k)}{@render line(r)}{/each}

	<p class="sec">A parte <span class="soft sm">· stima, non conta nel budget</span></p>
	<div class="b sm soft head"><span>Voce, in euro</span><span>Stima</span><span>Speso</span></div>
	{#each ext as r (r.k)}{@render line(r)}{/each}

	<button type="button" style="margin-top:12px" onclick={() => app.recalc()}>Ricalcola le stime</button>
	<p class="sm soft" style="margin-top:8px">
		Sono stime a fasce, non tariffe: voli e alloggio vengono da distanza, notti, stile e costo della vita del Paese (World Bank); cibo e attività seguono il programma. Il prezzo vero lo vedi
		sui siti di voli e hotel.
	</p>
</div>

<style>
	#p-budget{max-width:760px}
	.big{font:clamp(48px,7vw,80px)/1.1 var(--serif);margin:0 0 2px}
	.b{padding:12px 0;border-top:1px solid var(--line);display:grid;grid-template-columns:minmax(0,1fr) 104px 104px;gap:6px 10px;align-items:center}
	.b.head{border:0;padding-bottom:0}
	.b input{width:100%}.bar{grid-column:1/-1;height:4px;background:var(--line);overflow:hidden}.bar i{display:block;height:100%;background:var(--hot)}.bar i.over{background:var(--sun)}
	.target{display:flex;flex-wrap:wrap;gap:12px 20px;align-items:end;margin:18px 0 6px;padding:14px;background:var(--card);border-top:1px solid var(--gold)}.target label{flex:0 1 240px}
	.target p{flex:1 1 220px;font-weight:500}.target .bad{color:var(--hot)}.target .ok{color:var(--soft)}
	.sec .sm{font-family:Jost,system-ui,sans-serif}
</style>
