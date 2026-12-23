<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { PUBLIC_SITE_URL } from '$app/env/public';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import Landing3D from '#lib/components/Landing3D.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { app } from '#lib/stores/app.svelte.ts';

	let { children }: { children: Snippet } = $props();
	onMount(() => app.init());
</script>

<svelte:head>
	<title>LaHellyEscape · il tuo viaggio dentro al budget</title>
	<meta
		name="description"
		content="Dimmi quanto vuoi spendere: LaHellyEscape costruisce un itinerario completo ora per ora, in qualsiasi città del mondo, con luoghi da visitare, ristoranti, voli e hotel dentro al tuo budget."
	/>
	<meta property="og:title" content="LaHellyEscape" />
	<meta property="og:description" content="Il tuo viaggio completo, ora per ora, dentro al budget." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={PUBLIC_SITE_URL} />
	<meta property="og:image" content={PUBLIC_SITE_URL + '/og.jpg'} />
	<link rel="canonical" href={PUBLIC_SITE_URL} />
</svelte:head>

<Landing3D />
<Header />
<main>{@render children()}</main>
<Footer />
<Toast />
