<script lang="ts">
	// Home: vetrina. Il budget porta alla pianificazione, le mete in evidenza alle schede città
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import { tripHref } from '#lib/nav.ts';
	import { TABS } from '../params.ts';
	import DestinationCard from '#lib/components/DestinationCard.svelte';
	import Globe from '#lib/components/Globe.svelte';
	import StopsBar from '#lib/components/StopsBar.svelte';
	import { D } from '#lib/data/destinations.ts';
	import { num } from '#lib/domain/util.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const FEATURED = ['lisbona', 'tokyo', 'marrakech', 'newyork', 'santorini', 'bali'];
	const featured = $derived.by(() => {
		const pick = FEATURED.map((id) => D.find((d) => d.id === id)).filter((d) => !!d);
		return pick.length >= 4 ? pick.slice(0, 6) : D.slice(0, 6);
	});

	let budgetText = $state(app.draft.budget ? String(app.draft.budget) : '');
	function start(e: SubmitEvent) {
		e.preventDefault();
		const v = Math.round(num(budgetText.replace(/[^\d]/g, ''), 0, 1e6));
		if (v >= 50) app.draft.budget = v;
		goto(v >= 50 ? '/pianifica?passo=2' : '/pianifica');
	}

	// vecchi link della pagina unica (/#viaggio, /#budget, …): portano alla pagina nuova
	onMount(() => {
		const k = location.hash.slice(1);
		if (k === 'destinazioni') return goto('/destinazioni', { replaceState: true });
		if (k === 'viaggio' || (TABS as readonly string[]).includes(k)) {
			const tab = k === 'viaggio' ? 'giorni' : (k as (typeof TABS)[number]);
			const go = () => goto(tripHref(app.trip.id, tab), { replaceState: true });
			if (app.ready) go();
			else setTimeout(go, 0);
		}
	});

	const HOW = [
		['Dimmi il budget', 'Quanto vuoi spendere tra viaggio e alloggio, per tutto il gruppo. Cibo e attività li stimo a parte.'],
		['Scegli o lasciami scegliere', 'Indica città o paesi che ti piacciono, oppure lascia che trovi io le mete alla portata nella stagione giusta.'],
		['Parti con il programma', 'Ogni giornata ora per ora con luoghi e ristoranti reali, orari controllati, voli e hotel da prenotare.']
	];
</script>

<svelte:head>
	<meta
		name="description"
		content="Dimmi quanto vuoi spendere: LaHellyEscape costruisce un itinerario completo ora per ora, in qualsiasi città del mondo, con luoghi da visitare, ristoranti, voli e hotel dentro al tuo budget."
	/>
</svelte:head>

<section id="top" class="band">
	<div id="intro">
		<h1>Dove scappi stavolta?</h1>
		<p>Dimmi quanto vuoi spendere, quando e in quanti: ogni ora del viaggio, dai musei alla cena, la organizzo io dentro al tuo budget.</p>
		<form class="quick" onsubmit={start}>
			<label for="q-budget">Quanto vuoi spendere tra viaggio e alloggio?</label>
			<div class="money">
				<input id="q-budget" inputmode="numeric" placeholder="1500" autocomplete="off" bind:value={budgetText} oninput={() => (budgetText = budgetText.replace(/[^\d]/g, '').slice(0, 7))} /><b>€</b>
				<button class="go">Inizia a pianificare →</button>
			</div>
		</form>
		<p class="lk"><a href="/destinazioni">Sfoglia le destinazioni</a><a href="/viaggio">Guarda un viaggio d’esempio</a></p>
	</div>
	<Globe />
</section>

<section id="come" class="band">
	<h2>Come funziona</h2>
	<ol>
		{#each HOW as [h, p], i (h)}
			<li><i>{i + 1}</i><h3>{h}</h3><p class="soft">{p}</p></li>
		{/each}
	</ol>
</section>

<section id="destinazioni" class="band">
	<div class="head">
		<h2>Mete in evidenza</h2>
		<a class="btn" href="/destinazioni">Tutte le destinazioni →</a>
	</div>
	<div class="cards">
		{#each featured as d (d.id)}<DestinationCard {d} />{/each}
	</div>
	<StopsBar />
</section>

<section id="cta" class="band">
	<h2>Il prossimo viaggio parte da una cifra.</h2>
	<a class="btn go" href="/pianifica">Pianifica il viaggio</a>
</section>

<style>
	#top{background:var(--field);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,3vw,48px);align-items:center;padding-block:clamp(16px,2vw,28px) 0}
	#intro>p:first-of-type{margin-top:20px;max-width:34ch;font-size:19px}
	.quick{margin-top:28px;display:grid;gap:8px;max-width:520px}.quick label{font:20px/1.2 var(--serif)}
	.money{display:flex;align-items:baseline;gap:8px;border-bottom:1px solid var(--gold);flex-wrap:wrap}
	.money input{flex:1 1 120px;border:0;font:clamp(40px,6vw,60px)/1.1 var(--serif);padding:0;min-height:0;background:none}.money b{font:30px/1 var(--serif);font-weight:400;color:var(--gold)}
	.money .go{margin-bottom:10px}
	.lk{margin-top:14px}
	#come ol{list-style:none;margin:32px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:28px}
	#come li{border-top:1px solid var(--gold);padding-top:18px;display:grid;gap:8px}
	#come i{font:normal 44px/1 var(--serif);color:var(--gold)}
	#destinazioni{background:var(--blush)}
	.head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:end;gap:16px;margin-bottom:28px}
	.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,265px),1fr));gap:clamp(20px,3vw,36px) 24px}
	#cta{text-align:center;display:grid;justify-items:center;gap:24px}
	@media(max-width:680px){#top{grid-template-columns:minmax(0,1fr)}}
</style>
