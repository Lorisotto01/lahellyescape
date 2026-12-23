<script lang="ts">
	import { onMount, tick } from 'svelte';
	import DestinationGrid from '#lib/components/DestinationGrid.svelte';
	import Globe from '#lib/components/Globe.svelte';
	import TripForm from '#lib/components/TripForm.svelte';
	import TripView from '#lib/components/trip/TripView.svelte';
	import { app, type Tab } from '#lib/stores/app.svelte.ts';

	const TABS = ['giorni', 'luoghi', 'tavola', 'prenota', 'budget', 'valigia'];
	onMount(async () => {
		const k = location.hash.slice(1);
		if (TABS.includes(k)) {
			app.tab = k as Tab;
			await tick();
			document.getElementById('viaggio')?.scrollIntoView();
		}
	});
	const toTrip = async () => {
		await tick();
		document.getElementById('viaggio')?.scrollIntoView();
	};
</script>

<section id="top" class="band">
	<div id="intro">
		<h1>Dove scappi stavolta?</h1>
		<p>Dimmi quanto vuoi spendere, quando e in quanti: ogni ora del viaggio, dai musei alla cena, la organizzo io dentro al tuo budget.</p>
	</div>
	<Globe />
	<TripForm onmade={toTrip} />
</section>

<DestinationGrid />

{#if app.ready && app.trip}
	<TripView />
{:else}
	<section id="viaggio" class="band"><p class="soft">Carico i tuoi viaggi…</p></section>
{/if}

<style>
	#top{background:var(--field);display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(20px,3vw,48px);align-items:center;padding-block:clamp(16px,2vw,28px) 0}
	#intro p{margin-top:20px;max-width:34ch;font-size:19px}
	#viaggio{background:var(--blush)}
	@media(max-width:680px){#top{grid-template-columns:minmax(0,1fr)}#top :global(#form){margin-inline:-16px}}
</style>
