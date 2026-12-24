<script lang="ts">
	// Un viaggio, una scheda: l'indirizzo dice quale viaggio e quale sezione mostrare
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import TripView from '#lib/components/trip/TripView.svelte';
	import { tripHref } from '#lib/nav.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	const TITLES = { giorni: 'Giorno per giorno', luoghi: 'Da visitare', tavola: 'Ristoranti', prenota: 'Voli e hotel', budget: 'Budget', valigia: 'Valigia' } as const;
	const id = $derived(page.params.id ?? '');
	const tab = $derived(page.params.tab ?? 'giorni');
	const found = $derived(app.ready && app.trips.some((t) => t.id === id));

	$effect(() => {
		if (!app.ready) return;
		app.tab = tab;
		if (found) {
			if (app.cur !== id) app.select(id);
		} else if (app.authReady && app.mode !== 'wait') {
			// viaggio eliminato o di un altro browser: si torna al viaggio corrente
			goto(tripHref(app.trip.id, tab), { replaceState: true });
		}
	});
</script>

<svelte:head>
	<title>{found ? `${app.trip.name || 'Il mio viaggio'} · ${TITLES[tab]}` : 'Il mio viaggio'} · LaHellyEscape</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if found && app.trip.id === id}
	<TripView />
{:else}
	<section class="band"><p class="soft">Carico il viaggio…</p></section>
{/if}
