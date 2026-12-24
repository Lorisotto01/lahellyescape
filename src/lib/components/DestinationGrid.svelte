<script lang="ts">
	// Destinazioni (porting di rCards): filtri, mesi migliori, ricerca fra tutte le città
	import { D, MESI } from '#lib/data/destinations.ts';
	import { find, loadCities } from '#lib/domain/cities.ts';
	import { km } from '#lib/domain/dest.ts';
	import { norm } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';
	import CityPhoto from './CityPhoto.svelte';
	import DestinationCard from './DestinationCard.svelte';
	import StopsBar from './StopsBar.svelte';

	/** Sulla pagina /destinazioni il titolo è l'h1 e si vedono subito tutte le mete */
	let { page = false }: { page?: boolean } = $props();

	let q = $state('');
	let k = $state('');
	let m = $state(0);
	let o = $state(0);
	// svelte-ignore state_referenced_locally
	let all = $state(page);
	let citiesReady = $state(false);

	const conts = ['', ...new Set(D.map((d) => d.k!))];

	const list = $derived.by(() => {
		const qq = norm(q.trim());
		let L = D.filter((d) => (!k || d.k === k) && (!m || d.m!.includes(m)) && (!qq || norm(d.n + ' ' + d.p).includes(qq)));
		const far = (d: (typeof D)[number]) => km(app.draft.fp, [d.lon!, d.lat!]);
		if (o === 1) L = [...L].sort((a, b) => a.c - b.c);
		if (o === 2) L = [...L].sort((a, b) => far(a) - far(b));
		if (o === 3 && app.draft.budget) L = [...L].sort((a, b) => app.feasible(a.id).need - app.feasible(b.id).need);
		return L;
	});
	const filtered = $derived(!!(q.trim() || k || m));
	const cut = $derived(!all && !filtered && list.length > 8);
	const shown = $derived(cut ? list.slice(0, 8) : list);
	const others = $derived(q.trim() && citiesReady ? find(q, 12).filter((c) => c.id.startsWith('x:')) : []);
	const on = (id: string) => app.draft.stops.some((s) => s.s === id);
	const why = (id: string) => {
		if (!app.draft.budget) return '';
		const f = app.feasible(id);
		return f.ok ? '' : f.message;
	};
</script>

<section id="destinazioni" class="band">
	{#if page}<h1>Le destinazioni</h1>{:else}<h2>Scegli le destinazioni</h2>{/if}
	<p class="soft" style="margin-top:8px">
		Sottolineati in oro i mesi migliori. Il prezzo è una stima dell’alloggio a notte per persona nello stile scelto{app.draft.budget ? '; le mete dove viaggio e alloggio non rientrano nel budget sono attenuate' : ''}.
	</p>
	<div id="filters" class="row">
		<input
			id="q"
			type="search"
			placeholder="Cerca qualsiasi città del mondo"
			aria-label="Cerca città o Paese"
			bind:value={q}
			oninput={() => {
				q = q.slice(0, 50);
				if (!citiesReady) loadCities().then(() => (citiesReady = true));
			}}
		/>
		<select id="mese" aria-label="Mese" bind:value={m}>
			<option value={0}>Tutti i mesi</option>
			{#each MESI as mm, i (mm)}<option value={i + 1}>{mm}</option>{/each}
		</select>
		<select id="ord" aria-label="Ordina" bind:value={o}>
			<option value={0}>In evidenza</option><option value={1}>Dal meno caro</option><option value={2}>Dal più vicino</option>
			{#if app.draft.budget}<option value={3}>Più adatte al budget</option>{/if}
		</select>
		<div id="conts" role="group" aria-label="Continente">
			{#each conts as c (c)}<button type="button" aria-pressed={k === c} onclick={() => (k = c)}>{c || 'Tutto il mondo'}</button>{/each}
		</div>
	</div>
	<div id="cards">
		{#each shown as d (d.id)}<DestinationCard {d} />{/each}
		{#each others as c (c.id)}
			<article class="oth">
				<CityPhoto query={{ name: c.n, alt: c.alt, country: c.p, lat: c.pt?.[1], lon: c.pt?.[0] }} alt={c.n} />
				<div>
					<h3>{c.n}</h3>
					<p class="soft">{c.p}</p>
					{#if why(c.id)}<p class="need sm">{why(c.id)}</p>{/if}
					<div class="row">
						<span></span><button type="button" aria-pressed={on(c.id)} disabled={!!why(c.id) && !on(c.id)} onclick={() => app.toggle(c.id)}>{on(c.id) ? 'Tra le tappe' : 'Aggiungi'}</button>
					</div>
				</div>
			</article>
		{/each}
		{#if !shown.length && !others.length}<p>Nessuna città trovata.</p>{/if}
	</div>
	{#if cut}<p style="text-align:center;margin-top:20px"><button type="button" id="more" onclick={() => (all = true)}>Mostra tutte</button></p>{/if}
	<StopsBar />
</section>

<style>
	#filters{margin:20px 0}#filters input{flex:1 1 200px}
	#conts{display:flex;gap:6px;overflow-x:auto;padding:4px}#conts button{flex:none}
	#cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:clamp(20px,3vw,36px) 24px}
	.oth{overflow:hidden;display:flex;flex-direction:column}
	.oth>div{padding:16px 0 0;display:flex;flex-direction:column;gap:8px;flex:1}
	.oth .row{margin-top:auto;justify-content:space-between}
	.need{color:var(--hot);font-weight:500}
</style>
