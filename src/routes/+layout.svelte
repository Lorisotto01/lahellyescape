<script lang="ts">
	import '../app.css';
	import { onMount, type Snippet } from 'svelte';
	import { PUBLIC_SITE_URL } from '$app/env/public';
	import { page } from '$app/state';
	import Footer from '#lib/components/Footer.svelte';
	import Header from '#lib/components/Header.svelte';
	import Landing3D from '#lib/components/Landing3D.svelte';
	import Toast from '#lib/components/Toast.svelte';
	import { app } from '#lib/stores/app.svelte.ts';

	let { children }: { children: Snippet } = $props();
	const site = PUBLIC_SITE_URL.replace(/\/$/, '');
	const url = $derived(site + (page.url.pathname === '/' ? '/' : page.url.pathname));
	onMount(() => app.init());
</script>

<svelte:head>
	<title>LaHellyEscape · il tuo viaggio dentro al budget</title>
	<meta property="og:title" content="LaHellyEscape" />
	<meta property="og:description" content="Il tuo viaggio completo, ora per ora, dentro al budget." />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={url} />
	<meta property="og:image" content={site + '/og.jpg'} />
	<link rel="canonical" href={url} />
</svelte:head>

<Landing3D />
<Header />
<main>{@render children()}</main>
<Footer />
<Toast />
