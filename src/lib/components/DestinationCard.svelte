<script lang="ts">
	import { MESI, MULT } from '#lib/data/destinations.ts';
	import type { Destination } from '#lib/domain/types.ts';
	import { cityPhoto, type Photo } from '#lib/services/photos.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import { onMount } from 'svelte';
	import { art } from './art.ts';

	let { d }: { d: Destination } = $props();

	// titoli Wikipedia non deducibili dal nome mostrato
	const WIKI: Record<string, string> = { cusco: 'Machu Picchu', cartagena: 'Cartagena de Indias', queenstown: 'Queenstown (Nuova Zelanda)' };

	let photo = $state<Photo | null>(null);
	let loaded = $state(false);
	let el: HTMLElement;

	onMount(() => {
		// carica la foto solo quando la card sta per entrare nello schermo
		const io = new IntersectionObserver(
			(es) => {
				if (es.some((e) => e.isIntersecting)) {
					io.disconnect();
					cityPhoto(WIKI[d.id] ?? d.n).then((p) => (photo = p));
				}
			},
			{ rootMargin: '300px' }
		);
		io.observe(el);
		return () => io.disconnect();
	});

	const on = $derived(app.draft.stops.some((s) => s.s === d.id));
	const f = $derived(app.draft.budget ? app.feasible(d.id) : null);
	const daily = $derived(Math.round(d.c * (MULT[app.draft.style] ?? 1)));
</script>

<article class={{ 'off': f && !f.ok }} bind:this={el}>
	<div class="media">
		{@html art(d)}
		{#if photo}
			<img class={{ 'in': loaded }} src={photo.thumb} alt={d.n} loading="lazy" decoding="async" onload={() => (loaded = true)} onerror={() => (photo = null)} />
			<a class="credit" href={photo.page} target="_blank" rel="noopener">Foto: {photo.author} · {photo.license}</a>
		{/if}
	</div>
	<div>
		<h3>{d.n}</h3>
		<p class="soft">{d.p}, {d.lang}, {d.cur}</p>
		<div class="mon" role="img" aria-label={'Mesi migliori: ' + d.m!.map((m) => MESI[m - 1]).join(', ')}>
			{#each MESI as m, i (m)}<i class={{ 'on': d.m!.includes(i + 1) }}>{m[0]}</i>{/each}
		</div>
		{#if f && !f.ok}<p class="need sm">{f.message}</p>{/if}
		<div class="row">
			<span><b>{daily} €</b> al giorno</span>
			<button type="button" aria-pressed={on} disabled={!!f && !f.ok && !on} onclick={() => app.toggle(d.id)}>{on ? 'Tra le tappe' : 'Aggiungi'}</button>
		</div>
	</div>
</article>

<style>
	article{overflow:hidden;display:flex;flex-direction:column}
	.media{position:relative;aspect-ratio:1/1;overflow:hidden;background:var(--blush)}
	.media :global(svg){display:block;width:100%;height:100%}
	img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s;filter:saturate(.82) sepia(.1) contrast(1.02)}
	img.in{opacity:1}
	.media::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,#3d0a2255);mix-blend-mode:multiply;pointer-events:none}
	.credit{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:4px 8px;font-size:11px;line-height:1.3;color:#fff4f6;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.credit:hover{text-decoration:underline}
	article>div:last-child{padding:16px 0 0;display:flex;flex-direction:column;gap:8px;flex:1}
	.row{margin-top:auto;justify-content:space-between}
	.mon{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;font-size:13px;text-align:center}.mon i{font-style:normal;color:var(--soft);border-bottom:2px solid var(--line);padding-bottom:3px}.mon .on{border-color:var(--gold);color:var(--ink);font-weight:500}
	.off .media{opacity:.55}.need{color:var(--hot);font-weight:500}
</style>
