<script lang="ts">
	// Da visitare / Ristoranti (porting di rLists)
	import { RIST } from '#lib/data/destinations.ts';
	import { countryLabel, inf, stopsOf } from '#lib/domain/dest.ts';
	import type { Item } from '#lib/domain/types.ts';
	import { eur, maps } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	let { kind }: { kind: 'luoghi' | 'tavola' } = $props();
	const t = $derived(app.trip);
	const f = (a: Item) => (kind === 'tavola' ? a.k === 'r' : a.k === 'v' || a.k === 'e');

	const groups = $derived(
		stopsOf(t).map((s) => {
			const c = inf(t, s.s);
			const L = t.days.slice(s.i, s.i + s.n).flatMap((d, j) => d.items.filter(f).map((a) => [a, s.i + j] as const));
			const N = L.filter(([a]) => !a.g);
			const extra = kind === 'tavola' ? (RIST[s.s] || []).filter((r) => !L.some(([a]) => a.x === r.x)) : [];
			return { s, c, N, X: L.length - N.length, extra };
		})
	);
	const where = (a: Item, c: ReturnType<typeof inf>) => maps(a.g ? a.q || a.x : a.x, [a.g ? '' : a.z, c.n, countryLabel(c)].filter(Boolean).join(', '));
	const jump = (i: number) => {
		app.setDay(i);
		app.go('giorni').then(() => document.getElementById('viaggio')?.scrollIntoView());
	};
</script>

<div class="pane" id={'p-' + kind}>
	{#each groups as g (g.s.i)}
		<p class="sec">{g.c.n}</p>
		<div class="list">
			{#each g.N as [a, i] (i + a.t + a.x)}
				<article>
					<span class="k">{[a.z, a.c ? eur(a.c) + ' a testa' : kind === 'luoghi' ? 'gratis' : ''].filter(Boolean).join(', ')}</span>
					<h4>{a.x}</h4>
					{#if a.n}<p class="soft">{a.n}</p>{/if}
					<div class="lk"><button type="button" onclick={() => jump(i)}>Giorno {i + 1}, {a.t}</button><a href={where(a, g.c)} target="_blank" rel="noopener">Mappa</a>{#if a.src}<a href={a.src} target="_blank" rel="noopener">Sito ufficiale</a>{/if}</div>
				</article>
			{/each}
			{#each g.extra as a (a.x)}
				<article>
					<span class="k">{a.z}, {eur(a.c)} a testa</span>
					<h4>{a.x}</h4>
					<p class="soft">{a.n}. Non ancora in programma.</p>
					<div class="lk"><a href={maps(a.x, g.c.n)} target="_blank" rel="noopener">Mappa</a></div>
				</article>
			{/each}
		</div>
		{#if g.X}<p class="soft" style="margin-top:10px">
				{g.X === 1 ? 'Una voce è ancora un’idea' : g.X + ' voci sono ancora idee'} senza nome preciso: usa «Completa con luoghi reali» nella scheda dei giorni.
			</p>{/if}
	{/each}
	{#if kind === 'tavola'}<p class="sm soft" style="margin-top:20px">Prima di andare controlla sulla mappa che il locale sia aperto e se serve prenotare.</p>{/if}
</div>

<style>
	.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:0 32px}.list article{border-top:1px solid var(--line);padding:14px 0 4px;display:flex;flex-direction:column}.list .lk{margin-top:auto}.list h4{margin:0;font-size:18px;font-weight:500}.list .k{color:var(--gold);font-size:14px}
</style>
