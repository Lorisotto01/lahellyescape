<script lang="ts">
	import { MESI, MULT, PHOTO, WIKI } from '#lib/data/destinations.ts';
	import { LODGING_SHARE } from '#lib/domain/budget.ts';
	import type { Destination } from '#lib/domain/types.ts';
	import { cityHref } from '#lib/nav.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { art } from './art.ts';
	import CityPhoto from './CityPhoto.svelte';

	let { d }: { d: Destination } = $props();


	const on = $derived(app.draft.stops.some((s) => s.s === d.id));
	const f = $derived(app.draft.budget ? app.feasible(d.id) : null);
	const night = $derived(Math.round(d.c * LODGING_SHARE * (MULT[app.draft.style] ?? 1)));
</script>

<article class={{ 'off': f && !f.ok }}>
	<div class="ph"><CityPhoto query={{ name: d.n, title: WIKI[d.id], file: PHOTO[d.id], country: d.p, lat: d.lat, lon: d.lon }} alt={d.n}>{@html art(d)}</CityPhoto></div>
	<div>
		<h3><a href={cityHref(d.id)}>{d.n}</a></h3>
		<p class="soft">{d.p}, {d.lang}, {d.cur}</p>
		<div class="mon" role="img" aria-label={'Mesi migliori: ' + d.m!.map((m) => MESI[m - 1]).join(', ')}>
			{#each MESI as m, i (m)}<i class={{ 'on': d.m!.includes(i + 1) }}>{m[0]}</i>{/each}
		</div>
		{#if f && !f.ok}<p class="need sm">{f.message}</p>{/if}
		<div class="row">
			<span><b>{night} €</b> a notte</span>
			<button type="button" aria-pressed={on} disabled={!!f && !f.ok && !on} onclick={() => app.toggle(d.id)}>{on ? 'Tra le tappe' : 'Aggiungi'}</button>
		</div>
	</div>
</article>

<style>
	article{overflow:hidden;display:flex;flex-direction:column}
	.ph{overflow:hidden}.ph :global(.media){transition:transform .6s ease}article:has(h3 a:hover) .ph :global(.media){transform:scale(1.04)}
	h3 a{text-decoration:none}h3 a:hover{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:6px;text-decoration-thickness:1px}
	article>div:last-child{padding:16px 0 0;display:flex;flex-direction:column;gap:8px;flex:1}
	.row{margin-top:auto;justify-content:space-between}
	.mon{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;font-size:13px;text-align:center}.mon i{font-style:normal;color:var(--soft);border-bottom:2px solid var(--line);padding-bottom:3px}.mon .on{border-color:var(--gold);color:var(--ink);font-weight:500}
	.off :global(.media){opacity:.55}.need{color:var(--hot);font-weight:500}
</style>
