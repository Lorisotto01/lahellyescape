<script lang="ts">
	// Scheda di una voce di «Provati da noi»: copertina, tipo, voto, luogo e riassunto
	import { KIND_LABEL, PRICE, type Experience } from '#lib/domain/experiences.ts';
	import { photoUrl } from '#lib/services/experiences.ts';
	import Stars from './Stars.svelte';

	let { e, href = '/provati/' + e.slug }: { e: Experience; href?: string } = $props();
	const when = $derived(e.visited_on ? new Date(e.visited_on + 'T12:00:00').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }) : '');
</script>

<article>
	<div class="ph">
		{#if e.photos[0]}<img src={photoUrl(e.photos[0])} alt="" loading="lazy" decoding="async" />{:else}<span class="ph0" aria-hidden="true">{e.kind === 'roadtrip' ? '⟿' : e.kind === 'ristorante' ? '✦' : '◎'}</span>{/if}
	</div>
	<span class="kind">{KIND_LABEL[e.kind]}</span>
	<h3><a {href}>{e.title}</a></h3>
	<p class="soft sm">{[e.city, e.country].filter(Boolean).join(', ')}{when ? ' · ' + when : ''}{e.price_level ? ' · ' + PRICE[e.price_level] : ''}</p>
	<Stars value={e.rating} />
	{#if e.summary}<p class="sum">{e.summary}</p>{/if}
</article>

<style>
	article{display:flex;flex-direction:column;gap:6px;position:relative}
	.ph{position:relative;aspect-ratio:4/3;overflow:hidden;background:var(--blush);margin-bottom:8px}
	img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .6s ease;filter:saturate(.9)}
	article:has(h3 a:hover) img{transform:scale(1.04)}
	.ph0{display:grid;place-items:center;height:100%;font:64px/1 var(--serif);color:var(--gold)}
	.kind{color:var(--gold);font-size:12px;font-weight:500;letter-spacing:.08em;text-transform:uppercase}
	h3{margin:0}h3 a{text-decoration:none}h3 a::after{content:"";position:absolute;inset:0}
	h3 a:hover{text-decoration:underline;text-decoration-color:var(--gold);text-underline-offset:6px;text-decoration-thickness:1px}
	p{margin:0}.sum{font-size:15px}
</style>
