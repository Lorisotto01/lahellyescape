<script lang="ts">
	// Foto reale di una città (Wikidata/Wikimedia Commons) con attribuzione; segnaposto finché non arriva.
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import { cityPhoto, type Photo, type PhotoQuery } from '#lib/services/photos.ts';

	let { query, alt, ratio = '1 / 1', children }: { query: PhotoQuery; alt: string; ratio?: string; children?: Snippet } = $props();

	let photo = $state<Photo | null>(null);
	let loaded = $state(false);
	let el: HTMLDivElement;

	onMount(() => {
		// carica solo quando sta per entrare nello schermo
		const io = new IntersectionObserver(
			(es) => {
				if (es.some((e) => e.isIntersecting)) {
					io.disconnect();
					cityPhoto(query).then((p) => (photo = p));
				}
			},
			{ rootMargin: '300px' }
		);
		io.observe(el);
		return () => io.disconnect();
	});
</script>

<div class="media" bind:this={el} style:aspect-ratio={ratio}>
	{@render children?.()}
	{#if photo}
		<img class={{ in: loaded }} src={photo.thumb} {alt} loading="lazy" decoding="async" onload={() => (loaded = true)} onerror={() => (photo = null)} />
		<a class="credit" href={photo.page} target="_blank" rel="noopener">Foto: {photo.author} · {photo.license}</a>
	{/if}
</div>

<style>
	.media{position:relative;overflow:hidden;background:var(--blush)}
	.media :global(svg){display:block;width:100%;height:100%}
	img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .6s;filter:saturate(.82) sepia(.1) contrast(1.02)}
	img.in{opacity:1}
	.media::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,#3d0a2255);mix-blend-mode:multiply;pointer-events:none}
	.credit{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:4px 8px;font-size:11px;line-height:1.3;color:#fff4f6;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
	.credit:hover{text-decoration:underline}
</style>
