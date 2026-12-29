<script lang="ts">
	// Una voce di «Provati da noi»: foto, voto, racconto e, per i road trip, le tappe con il percorso su Maps
	import Stars from '#lib/components/Stars.svelte';
	import { D } from '#lib/data/destinations.ts';
	import { isEditor, KIND_LABEL, PRICE } from '#lib/domain/experiences.ts';
	import { maps, u8 } from '#lib/domain/util.ts';
	import { photoUrl } from '#lib/services/experiences.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const e = $derived(data.e);
	const dest = $derived(e.dest_id ? D.find((d) => d.id === e.dest_id) : undefined);
	const when = $derived(e.visited_on ? new Date(e.visited_on + 'T12:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
	const paras = $derived((e.body ?? '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean));
	const stops = $derived(Array.isArray(e.stops) ? e.stops.filter((s) => typeof s?.name === 'string' && s.name.trim()) : []);
	const where = $derived([e.city, e.country].filter(Boolean).join(', '));
	const mapHref = $derived(e.lat != null && e.lon != null ? `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lon}` : maps(e.title, where));
	const pt = (s: (typeof stops)[number]) => (s.lat != null && s.lon != null ? `${s.lat},${s.lon}` : s.name);
	const route = $derived(
		stops.length >= 2
			? 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=' +
					u8(pt(stops[0])) +
					'&destination=' +
					u8(pt(stops[stops.length - 1])) +
					(stops.length > 2 ? '&waypoints=' + u8(stops.slice(1, -1).slice(0, 9).map(pt).join('|')) : '')
			: ''
	);
	let big = $state<string | null>(null);
</script>

<svelte:head>
	<title>{e.title} · Provati da noi · LaHellyEscape</title>
	<meta name="description" content={e.summary || `${KIND_LABEL[e.kind]} provato da noi${where ? ' a ' + where : ''}.`} />
	{#if e.photos[0]}<meta property="og:image" content={photoUrl(e.photos[0])} />{/if}
</svelte:head>

<article>
	<header class="band hero">
		<div class="txt">
			<p class="crumb sm"><a href="/provati">Provati da noi</a> · <a href={'/provati?tipo=' + e.kind}>{KIND_LABEL[e.kind]}</a></p>
			<h1>{e.title}</h1>
			{#if where}<p class="where">{where}</p>{/if}
			<p class="meta"><Stars value={e.rating} size={22} />{#if e.price_level}<span>{PRICE[e.price_level]}</span>{/if}{#if when}<span class="soft">Visitato il {when}</span>{/if}</p>
			{#if e.summary}<p class="lead">{e.summary}</p>{/if}
			<div class="row cta">
				{#if e.kind === 'roadtrip' && route}<a class="btn go" href={route} target="_blank" rel="noopener">Apri il percorso su Maps</a>
				{:else if e.kind !== 'roadtrip'}<a class="btn" href={mapHref} target="_blank" rel="noopener">Vedi sulla mappa</a>{/if}
				{#if dest}<a class="btn" href={'/destinazioni/' + dest.id}>Scopri {dest.n}</a>{/if}
				{#if isEditor(app.user)}<a class="btn" href={'/redazione/' + e.id}>Modifica</a>{/if}
			</div>
		</div>
		{#if e.photos[0]}
			<button type="button" class="cover" onclick={() => (big = e.photos[0])} aria-label="Ingrandisci la foto"><img src={photoUrl(e.photos[0])} alt={e.title} /></button>
		{/if}
	</header>

	{#if paras.length || stops.length}
		<section class="band body">
			{#if paras.length}
				<div class="story">
					{#each paras as p, i (i)}<p>{p}</p>{/each}
				</div>
			{/if}
			{#if stops.length}
				<div class="stops">
					<h2>Le tappe</h2>
					<ol>
						{#each stops as s, i (i)}
							<li><b>{s.name}</b>{#if s.note}<span class="soft">{s.note}</span>{/if}</li>
						{/each}
					</ol>
				</div>
			{/if}
		</section>
	{/if}

	{#if e.photos.length > 1}
		<section class="band gallery">
			<h2>Foto</h2>
			<div class="grid">
				{#each e.photos.slice(1) as ph (ph)}
					<button type="button" onclick={() => (big = ph)} aria-label="Ingrandisci la foto"><img src={photoUrl(ph)} alt="" loading="lazy" decoding="async" /></button>
				{/each}
			</div>
		</section>
	{/if}
</article>

<svelte:window onkeydown={(ev) => big && ev.key === 'Escape' && (big = null)} />

{#if big}
	<div class="lb" role="dialog" aria-modal="true" aria-label="Foto ingrandita" tabindex="-1" onclick={() => (big = null)} onkeydown={(ev) => ev.key === 'Escape' && (big = null)}>
		<img src={photoUrl(big)} alt="" />
		<button type="button" class="x" onclick={() => (big = null)} aria-label="Chiudi">×</button>
	</div>
{/if}

<style>
	.hero{background:var(--field);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(24px,4vw,56px);align-items:center}
	.crumb{color:var(--soft);margin-bottom:10px}.crumb a{text-decoration-color:var(--gold);text-underline-offset:4px}
	.where{font:24px/1.2 var(--serif);color:var(--gold);margin:6px 0 12px}
	.meta{display:flex;align-items:center;flex-wrap:wrap;gap:14px;margin:0 0 14px}
	.lead{font-size:18px;max-width:52ch}
	.cta{margin-top:22px}
	.cover{padding:0;border:0;background:none;cursor:zoom-in;display:block}
	.cover img{width:100%;aspect-ratio:4/3;object-fit:cover;display:block;box-shadow:0 20px 50px rgb(61 10 34/.18)}
	.body{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:clamp(28px,5vw,72px);align-items:start}
	.story p{font-size:18px;line-height:1.7;margin:0 0 1.1em;max-width:64ch}
	h2{font-size:clamp(28px,3.4vw,40px);margin-bottom:18px}
	.stops ol{list-style:none;margin:0;padding:0;counter-reset:t}
	.stops li{counter-increment:t;display:grid;grid-template-columns:40px 1fr;column-gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
	.stops li::before{content:counter(t);grid-row:span 2;font:28px/1 var(--serif);color:var(--gold)}
	.stops li b{font-weight:500}.stops li span{font-size:15px}
	.gallery{background:var(--blush)}
	.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:12px}
	.grid button{padding:0;border:0;background:none;cursor:zoom-in}
	.grid img{width:100%;aspect-ratio:1;object-fit:cover;display:block;transition:transform .4s}.grid button:hover img{transform:scale(1.03)}
	.lb{position:fixed;inset:0;z-index:50;background:rgb(20 4 12/.92);display:grid;place-items:center;padding:24px;cursor:zoom-out;animation:in .2s ease}
	.lb img{max-width:100%;max-height:100%;object-fit:contain}
	.lb .x{position:absolute;top:12px;right:12px;width:44px;height:44px;font-size:28px;background:none;border:1px solid var(--gold);color:#fff4f6}
	@keyframes in{from{opacity:0}}
	@media(max-width:760px){.hero{grid-template-columns:minmax(0,1fr)}.cover{order:-1}}
</style>
