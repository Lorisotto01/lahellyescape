<script lang="ts">
	// «Il mio viaggio»: apre l'ultimo viaggio aperto (o quello d'esempio)
	import { goto } from '$app/navigation';
	import { tripHref } from '#lib/nav.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	$effect(() => {
		if (app.ready && app.trip) goto(tripHref(app.trip.id, app.tab), { replaceState: true });
	});
</script>

<svelte:head><title>Il mio viaggio · LaHellyEscape</title><meta name="robots" content="noindex" /></svelte:head>

<section class="band"><p class="soft">Apro il tuo viaggio…</p></section>
