<script lang="ts">
	// Area riservata alla redazione: solo account confermati @lahellyescape.it.
	// Il controllo qui è solo per la UI: i permessi veri li applica il database (RLS su lahelly.experiences e sul bucket).
	import type { Snippet } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { EDITOR_DOMAIN, isEditor } from '#lib/domain/experiences.ts';
	import { loginHref } from '#lib/nav.ts';
	import { supabase } from '#lib/services/supabase.ts';
	import { app } from '#lib/stores/app.svelte.ts';

	let { children }: { children: Snippet } = $props();
	const db = supabase();

	$effect(() => {
		if (db && app.authReady && !app.user) goto(loginHref(page.url.pathname), { replaceState: true });
	});
</script>

<svelte:head><meta name="robots" content="noindex" /></svelte:head>

<section class="band red">
	{#if !db}
		<h1>Redazione non attiva</h1>
		<p class="soft">Supabase non è configurato su questo sito.</p>
	{:else if !app.authReady || !app.user}
		<p class="soft" role="status">Controllo l’accesso…</p>
	{:else if !isEditor(app.user)}
		<h1>Area riservata</h1>
		<p class="soft">Questa sezione è solo per la redazione: serve un account confermato con indirizzo <b>{EDITOR_DOMAIN}</b>.</p>
		<p class="soft sm">Sei collegata/o come {app.user.email}.</p>
		<div class="row"><a class="btn" href="/provati">Vai a «Provati da noi»</a><a class="btn" href="/profilo">Il mio profilo</a></div>
	{:else}
		{@render children()}
	{/if}
</section>

<style>
	.red{min-height:60vh;padding-top:clamp(28px,5vw,56px)}
	.row{margin-top:20px}
</style>
